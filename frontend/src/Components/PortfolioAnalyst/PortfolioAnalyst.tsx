import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FiAlertTriangle, FiCheckCircle, FiCpu, FiExternalLink, FiGlobe, FiRefreshCw, FiShield, FiTarget, FiZap,
} from "react-icons/fi";
import { PortfolioGet } from "../../Models/Portfolio";
import { AiAction, MarketData, PortfolioAnalysisResponse } from "../../Models/AiAnalysis";
import { portfolioAnalysisAPI } from "../../Services/AiService";
import { buildMarketData } from "../../Helpers/MarketMetrics";
import { translateSector } from "../../Helpers/Translations";
import { useAuth } from "../../Context/useAuth";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Badge } from "@/Components/ui/badge";
import { Progress } from "@/Components/ui/progress";
import { Skeleton } from "@/Components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/Components/ui/alert";

// ---------------------------------------------------------------------------
// Analistul AI pentru întregul portofoliu (Panoul principal).
// 1. Colectează datele de piață pentru fiecare acțiune (din cache-ul FMP).
// 2. Le trimite la backend (/api/ai/portfolio-analysis), care adaugă prețurile
//    de cumpărare din baza de date și întreabă modelul AI (Gemini + Google Search).
// 3. Afișează: scor, sentimentul pieței, recomandări CUMPĂRĂ/PĂSTREAZĂ/VINDE,
//    alocarea pe sectoare (acum vs. recomandat), planul pentru buget, sfaturi, riscuri.
// Ultima analiză se păstrează în localStorage, ca să nu consumi cereri AI la fiecare refresh.
// ---------------------------------------------------------------------------

type Props = {
  portfolio: PortfolioGet[];
  onMarketData?: (prices: Record<string, number>) => void; // prețurile curente, pentru cardurile din portofoliu
};

type Step = "idle" | "market" | "ai";

const ACTION_LABEL: Record<AiAction, string> = { BUY: "CUMPĂRĂ", HOLD: "PĂSTREAZĂ", SELL: "VINDE" };
const ACTION_STYLE: Record<AiAction, string> = {
  BUY: "bg-up/10 text-up border-up/30",
  HOLD: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  SELL: "bg-down/10 text-down border-down/30",
};
const SENTIMENT_STYLE: Record<string, string> = {
  pozitiv: "text-up",
  neutru: "text-amber-500",
  negativ: "text-down",
};

const money = (v: number | null | undefined) =>
  v === null || v === undefined
    ? "–"
    : "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const storageKey = (user?: string) => `ai-portfolio-analysis:${user ?? "anonim"}`;

// Inel de progres pentru scorul portofoliului (0-100)
const ScoreRing = ({ score }: { score: number }) => {
  const r = 30;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const color = clamped >= 70 ? "var(--up)" : clamped >= 45 ? "#f59e0b" : "var(--down)";
  return (
    <svg viewBox="0 0 76 76" className="h-20 w-20 -rotate-90">
      <circle cx="38" cy="38" r={r} fill="none" strokeWidth="7" style={{ stroke: "var(--muted)" }} />
      <circle
        cx="38" cy="38" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - clamped / 100)}
        style={{ stroke: color, transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
};

const PortfolioAnalyst = ({ portfolio, onMarketData }: Props) => {
  const { user } = useAuth();
  const [budget, setBudget] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PortfolioAnalysisResponse | null>(null);
  const [showSources, setShowSources] = useState(false);

  // la deschidere: ultima analiză salvată
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(user?.userName));
      if (saved) setResult(JSON.parse(saved));
    } catch {}
  }, [user?.userName]);

  const running = step !== "idle";
  const hasStocks = portfolio.length > 0;

  const analyze = async () => {
    setError(null);
    setStep("market");
    try {
      // 1. date de piață (paralel; fiecare acțiune: profil + istoric, din cache dacă există)
      const market: MarketData[] = await Promise.all(portfolio.map((p) => buildMarketData(p.symbom)));
      const prices: Record<string, number> = {};
      market.forEach((m) => {
        if (m.price) prices[m.symbol.toUpperCase()] = m.price;
      });
      onMarketData?.(prices);

      // 2. analiza AI
      setStep("ai");
      const amount = parseFloat(budget);
      const res = await portfolioAnalysisAPI({ budget: amount > 0 ? amount : undefined, market });
      setResult(res.data);
      try {
        localStorage.setItem(storageKey(user?.userName), JSON.stringify(res.data));
      } catch {}
    } catch (e: any) {
      if (axios.isAxiosError(e)) {
        const data = e.response?.data;
        setError(
          typeof data === "string" && data
            ? data
            : e.code === "ECONNABORTED"
            ? "Analiza a durat prea mult. Încearcă din nou."
            : "Analiza AI a eșuat. Verifică dacă backend-ul rulează."
        );
      } else {
        setError("Analiza AI a eșuat.");
      }
    } finally {
      setStep("idle");
    }
  };

  // Alocarea pe sectoare: unim sectoarele actuale cu cele recomandate
  const sectorRows = useMemo(() => {
    if (!result) return [];
    const map = new Map<string, { sector: string; current: number; recommended: number; comment: string }>();
    result.portfolio.sectors.forEach((s) =>
      map.set(s.sector.toLowerCase(), { sector: s.sector, current: s.pct, recommended: 0, comment: "" })
    );
    (result.analysis.sectorAllocation ?? []).forEach((s) => {
      const key = s.sector.toLowerCase();
      const row = map.get(key) ?? { sector: s.sector, current: 0, recommended: 0, comment: "" };
      row.recommended = s.recommendedPct;
      row.comment = s.comment;
      map.set(key, row);
    });
    return [...map.values()].sort((a, b) => Math.max(b.current, b.recommended) - Math.max(a.current, a.recommended));
  }, [result]);

  const a = result?.analysis;
  const snap = result?.portfolio;
  const budgetTotal = a?.budgetPlan?.reduce((s, b) => s + (b.amount || 0), 0) ?? 0;

  return (
    <section className="panel relative overflow-hidden shadow-md">
      {/* fundal decorativ */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/15 blur-3xl" />

      {/* ---------- antet + buton ---------- */}
      <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
            <FiCpu className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Analist AI pentru portofoliu</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Analizează toate acțiunile tale: sentimentul pieței din știri recente, prețul actual față de prețul la care
              ai cumpărat, recomandări de cumpărare / păstrare / vânzare și cum să îți împarți bugetul pe sectoare.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <div className="relative sm:w-48">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">$</span>
            <Input
              type="number"
              min="0"
              step="50"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Buget nou (opțional)"
              className="h-10 pl-8"
              disabled={running}
            />
          </div>
          <Button onClick={analyze} disabled={running || !hasStocks} size="lg" className="h-10 px-5">
            {running ? <FiRefreshCw className="animate-spin" /> : result ? <FiRefreshCw /> : <FiZap />}
            {running ? "Se analizează..." : result ? "Analizează din nou" : "Analizează portofoliul"}
          </Button>
        </div>
      </div>

      {!hasStocks && (
        <p className="relative border-t border-line px-5 py-4 text-sm text-muted-foreground sm:px-6">
          Adaugă acțiuni în portofoliu ca să poți folosi analistul AI.
        </p>
      )}

      {/* ---------- progres ---------- */}
      {running && (
        <div className="relative border-t border-line px-5 py-6 sm:px-6">
          <ol className="space-y-3 text-sm">
            <li className={`flex items-center gap-3 ${step === "market" ? "text-fg" : "text-muted-foreground"}`}>
              {step === "market" ? <FiRefreshCw className="h-4 w-4 animate-spin text-brand" /> : <FiCheckCircle className="h-4 w-4 text-up" />}
              Colectez prețurile și istoricul pentru {portfolio.length} {portfolio.length === 1 ? "acțiune" : "acțiuni"}...
            </li>
            <li className={`flex items-center gap-3 ${step === "ai" ? "text-fg" : "text-muted-foreground"}`}>
              {step === "ai" ? <FiRefreshCw className="h-4 w-4 animate-spin text-brand" /> : <FiGlobe className="h-4 w-4" />}
              Analistul AI caută știri recente și evaluează portofoliul (poate dura până la un minut)...
            </li>
          </ol>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {/* ---------- eroare ---------- */}
      {error && !running && (
        <div className="relative mx-5 mb-5 sm:mx-6">
          <Alert variant="destructive">
            <FiAlertTriangle />
            <AlertTitle>Analiza nu a putut fi făcută</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* ---------- rezultat ---------- */}
      {a && snap && !running && (
        <div className="relative space-y-6 border-t border-line p-5 sm:p-6">
          {/* scoruri */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="flex items-center gap-4 rounded-2xl bg-surface2/60 p-4">
              <div className="relative">
                <ScoreRing score={a.portfolioScore} />
                <span className="absolute inset-0 grid place-items-center text-lg font-bold tabular-nums">{a.portfolioScore}</span>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Scor portofoliu</div>
                <div className="mt-1 text-sm font-semibold">din 100</div>
              </div>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Sentimentul pieței</div>
              <div className={`mt-1 text-lg font-bold capitalize ${SENTIMENT_STYLE[a.marketSentiment?.label] ?? ""}`}>
                {a.marketSentiment?.label}
              </div>
              {/* bară -100 ... +100 */}
              <div className="relative mt-3 h-2 rounded-full bg-linear-to-r from-red-500 via-amber-400 to-emerald-500">
                <span
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-fg shadow"
                  style={{ left: `${(Math.max(-100, Math.min(100, a.marketSentiment?.score ?? 0)) + 100) / 2}%` }}
                />
              </div>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Nivel de risc</div>
              <div className="mt-1 flex items-center gap-2 text-lg font-bold capitalize">
                <FiShield className={a.riskLevel === "ridicat" ? "text-down" : a.riskLevel === "mediu" ? "text-amber-500" : "text-up"} />
                {a.riskLevel}
              </div>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Valoare portofoliu</div>
              <div className="mt-1 text-lg font-bold tabular-nums">{money(snap.totalValue)}</div>
              {snap.totalProfitLoss !== null && (
                <div className={`text-sm font-semibold tabular-nums ${snap.totalProfitLoss >= 0 ? "text-up" : "text-down"}`}>
                  {snap.totalProfitLoss >= 0 ? "+" : "−"}
                  {money(Math.abs(snap.totalProfitLoss))} ({snap.totalProfitLossPct?.toFixed(2)}%)
                </div>
              )}
            </div>
          </div>

          {/* rezumat */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="section-title">Rezumat</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{a.summary}</p>
            </div>
            <div>
              <h3 className="section-title">Piața acum</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{a.marketSentiment?.explanation}</p>
            </div>
          </div>

          {/* recomandări pe acțiuni */}
          <div>
            <h3 className="section-title">Recomandări pe acțiuni</h3>
            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              {(a.stocks ?? []).map((s) => {
                const h = snap.holdings.find((x) => x.symbol.toUpperCase() === s.symbol.toUpperCase());
                const action = (ACTION_LABEL[s.action] ? s.action : "HOLD") as AiAction;
                return (
                  <article key={s.symbol} className="rounded-xl border bg-background/50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold">{s.symbol}</div>
                        <div className="truncate text-xs text-muted-foreground">{h?.companyName}</div>
                      </div>
                      <Badge variant="outline" className={`h-6 px-2.5 font-bold ${ACTION_STYLE[action]}`}>
                        {ACTION_LABEL[action]}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <div className="text-muted-foreground">Preț curent</div>
                        <div className="font-semibold tabular-nums">{money(h?.currentPrice)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Prețul tău</div>
                        <div className="font-semibold tabular-nums">{money(h?.avgBuyPrice)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Profit</div>
                        <div
                          className={`font-semibold tabular-nums ${
                            h?.profitLossPct == null ? "" : h.profitLossPct >= 0 ? "text-up" : "text-down"
                          }`}
                        >
                          {h?.profitLossPct == null ? "–" : `${h.profitLossPct >= 0 ? "+" : ""}${h.profitLossPct.toFixed(1)}%`}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Încredere</span>
                      <Progress value={Math.max(0, Math.min(100, s.confidence))} className="h-1.5 flex-1" />
                      <span className="tabular-nums">{s.confidence}%</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed">{s.reason}</p>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>
                        Sentiment: <span className={`font-semibold ${SENTIMENT_STYLE[s.sentiment] ?? ""}`}>{s.sentiment}</span>
                      </span>
                      {s.targetPrice ? (
                        <span className="inline-flex items-center gap-1">
                          <FiTarget className="h-3.5 w-3.5" /> Țintă: <span className="font-semibold text-fg">{money(s.targetPrice)}</span>
                        </span>
                      ) : null}
                      {h?.weightPct != null && <span>Pondere: {h.weightPct.toFixed(1)}%</span>}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* alocare pe sectoare + buget */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="section-title">Alocare pe sectoare</h3>
              <div className="mt-1 flex gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-muted-foreground" /> Acum</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" /> Recomandat</span>
              </div>
              <ul className="mt-3 space-y-4">
                {sectorRows.map((row) => (
                  <li key={row.sector}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium">{translateSector(row.sector)}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {row.current.toFixed(0)}% → <span className="font-semibold text-brand">{row.recommended.toFixed(0)}%</span>
                      </span>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <div className="h-1.5 rounded-full bg-surface2">
                        <div className="h-1.5 rounded-full bg-muted-foreground/60" style={{ width: `${Math.min(100, row.current)}%` }} />
                      </div>
                      <div className="h-1.5 rounded-full bg-surface2">
                        <div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.min(100, row.recommended)}%` }} />
                      </div>
                    </div>
                    {row.comment && <p className="mt-1 text-xs text-muted-foreground">{row.comment}</p>}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="section-title">Plan pentru buget</h3>
              {a.budgetPlan?.length ? (
                <>
                  <p className="mt-1 text-xs text-muted-foreground">Cum să investești {money(result!.budget ?? budgetTotal)}:</p>
                  <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
                    {a.budgetPlan.map((b, i) => (
                      <li key={i} className="flex items-start justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{b.target}</div>
                          <div className="text-xs text-muted-foreground">{b.reason}</div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-semibold tabular-nums">{money(b.amount)}</div>
                          {budgetTotal > 0 && (
                            <div className="text-xs text-muted-foreground tabular-nums">{((b.amount / budgetTotal) * 100).toFixed(0)}%</div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Completează „Buget nou” înainte de analiză ca să primești un plan concret de investire.
                </p>
              )}
            </div>
          </div>

          {/* sfaturi + riscuri */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-up/25 bg-up/5 p-4">
              <h3 className="flex items-center gap-2 font-semibold text-up"><FiCheckCircle /> Sfaturi</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
                {(a.tips ?? []).map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
            <div className="rounded-2xl border border-down/25 bg-down/5 p-4">
              <h3 className="flex items-center gap-2 font-semibold text-down"><FiAlertTriangle /> Riscuri</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
                {(a.risks ?? []).map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          </div>

          {/* surse + subsol */}
          <div className="flex flex-col gap-3 border-t border-line pt-4 text-xs text-muted-foreground">
            {result!.sources?.length > 0 && (
              <div>
                <button onClick={() => setShowSources((v) => !v)} className="inline-flex items-center gap-1.5 font-medium hover:text-fg">
                  <FiGlobe /> {showSources ? "Ascunde" : "Arată"} sursele folosite ({result!.sources.length})
                </button>
                {showSources && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {result!.sources.map((s, i) => (
                      <li key={i}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 hover:border-brand hover:text-fg"
                        >
                          {s.title || "sursă"} <FiExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <p>
              Analiză generată pe {new Date(result!.generatedAt).toLocaleString("ro-RO")} de {result!.model}
              {result!.usedWebSearch ? ", cu căutare Google pentru știri recente" : ", fără căutare web"}. Nu reprezintă sfat
              financiar; verifică informațiile înainte de a lua decizii.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default PortfolioAnalyst;

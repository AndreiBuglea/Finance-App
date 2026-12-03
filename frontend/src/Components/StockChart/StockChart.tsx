import React, { useEffect, useMemo, useState } from "react";
import { getCompanyProfile, getHistoricalPrices, PriceBar } from "../../api";
import { CompanyProfile } from "../../company";
import { formatLargeMonetaryNumber, formatLargeNonMonetaryNumber } from "../../Helpers/NumberFormatting";
import { useTheme } from "../../Context/useTheme";

// ---------------------------------------------------------------------------
// Grafic de bursă inspirat din aplicația Stocks (iOS), desenat direct în SVG
// (fără bibliotecă de grafice). Ce știe:
//  - intervale 1S / 1L / 3L / 6L / YTD / 1A / 5A, tăiate local din aceleași date;
//  - grafic linie (cu umplere în degrade) sau lumânări (candlestick);
//  - volum sub grafic;
//  - medii mobile MA 50 / MA 200;
//  - hover: preț, dată, OHLC pentru ziua respectivă;
//  - click + trage: compară două zile (ca gestul cu două degete de pe iPhone);
//  - statistici sub grafic (Open, High, Low, Vol, 52W, Mkt Cap...).
// Cereri FMP: 1 pentru istoric (cache 6h) + profilul, care e deja în cache
// pentru că îl cere și pagina companiei.
// ---------------------------------------------------------------------------

type Props = { ticker: string };

type RangeKey = "1W" | "1M" | "3M" | "6M" | "YTD" | "1Y" | "5Y";
type ChartType = "line" | "candle";

const RANGES: { key: RangeKey; label: string; title: string; days?: number }[] = [
  { key: "1W", label: "1S", title: "Ultima săptămână", days: 7 },
  { key: "1M", label: "1L", title: "Ultima lună", days: 31 },
  { key: "3M", label: "3L", title: "Ultimele 3 luni", days: 92 },
  { key: "6M", label: "6L", title: "Ultimele 6 luni", days: 183 },
  { key: "YTD", label: "YTD", title: "De la începutul anului" },
  { key: "1Y", label: "1A", title: "Ultimul an", days: 365 },
  { key: "5Y", label: "5A", title: "Ultimii 5 ani", days: 365 * 5 + 2 },
];

// Culorile depind de temă (în tema luminoasă, nuanțe mai închise ca să se citească pe alb)
const PALETTE = {
  dark: { up: "#30D158", down: "#FF453A", grid: "rgba(255,255,255,0.07)", axis: "#8e8e93", cursor: "rgba(255,255,255,0.45)", surface: "#10131a" },
  light: { up: "#16a34a", down: "#dc2626", grid: "rgba(15,23,42,0.07)", axis: "#64748b", cursor: "rgba(15,23,42,0.35)", surface: "#ffffff" },
};
const MA50_COLOR = "#FF9F0A";
const MA200_COLOR = "#64D2FF";

// Dimensiuni SVG (lățimea vine de la container)
const HEIGHT_PRICE = 260;
const HEIGHT_VOLUME = 56;
const GAP = 10;
const AXIS_BOTTOM = 22;
const PAD_LEFT = 4;
const PAD_RIGHT = 56; // loc pentru etichetele de preț din dreapta
const PAD_TOP = 12;
const TOTAL_HEIGHT = PAD_TOP + HEIGHT_PRICE + GAP + HEIGHT_VOLUME + AXIS_BOTTOM;

// Cu prea multe lumânări, fiecare ar avea sub 2px: le grupăm (ex. 5A -> lumânări săptămânale)
const MAX_CANDLES = 130;

// ----------------------------- utilitare ------------------------------------

const parseDay = (iso: string) => new Date(iso + "T00:00:00");

const fmtPrice = (v: number) =>
  v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtChange = (change: number, base: number) => {
  const sign = change >= 0 ? "+" : "−";
  const pct = base ? (Math.abs(change) / base) * 100 : 0;
  return `${sign}${fmtPrice(Math.abs(change))} (${sign}${pct.toFixed(2)}%)`;
};

const fmtDay = (iso: string) =>
  parseDay(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" });

const fmtTick = (iso: string, range: RangeKey) => {
  const d = parseDay(iso);
  if (range === "1W") return d.toLocaleDateString("ro-RO", { weekday: "short" });
  if (range === "1M" || range === "3M") return d.toLocaleDateString("ro-RO", { day: "numeric", month: "short" });
  if (range === "5Y") return String(d.getFullYear());
  return d.toLocaleDateString("ro-RO", { month: "short" });
};

// „Pași frumoși” pentru axa Y: 1, 2, 2.5, 5 × 10^n
const niceTicks = (min: number, max: number, count = 4) => {
  const span = max - min || 1;
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(t);
  return ticks;
};

// Medie mobilă simplă pe prețul de închidere (null până avem destule zile)
const movingAverage = (bars: PriceBar[], period: number) => {
  const out: (number | null)[] = [];
  let sum = 0;
  bars.forEach((b, i) => {
    sum += b.close;
    if (i >= period) sum -= bars[i - period].close;
    out.push(i >= period - 1 ? sum / period : null);
  });
  return out;
};

// Grupează câte `size` zile consecutive într-o singură lumânare
const groupBars = (bars: PriceBar[], size: number): PriceBar[] => {
  if (size <= 1) return bars;
  const out: PriceBar[] = [];
  for (let i = 0; i < bars.length; i += size) {
    const chunk = bars.slice(i, i + size);
    out.push({
      date: chunk[chunk.length - 1].date,
      open: chunk[0].open,
      close: chunk[chunk.length - 1].close,
      high: Math.max(...chunk.map((b) => b.high)),
      low: Math.min(...chunk.map((b) => b.low)),
      volume: chunk.reduce((s, b) => s + b.volume, 0),
    });
  }
  return out;
};

// Lățimea containerului, urmărită cu ResizeObserver (graficul e responsive)
// (callback ref: div-ul apare abia după încărcarea datelor)
const useWidth = () => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!node) return;
    const obs = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    obs.observe(node);
    return () => obs.disconnect();
  }, [node]);
  return [setNode, width] as const;
};

// ----------------------------- componenta -----------------------------------

const StockChart = ({ ticker }: Props) => {
  const [history, setHistory] = useState<PriceBar[] | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [failed, setFailed] = useState(false);

  const [range, setRange] = useState<RangeKey>("1M");
  const [chartType, setChartType] = useState<ChartType>("line");
  const [showMA50, setShowMA50] = useState(false);
  const [showMA200, setShowMA200] = useState(false);

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [anchorIdx, setAnchorIdx] = useState<number | null>(null); // începutul selecției (click + trage)

  const [containerRef, width] = useWidth();
  const { theme } = useTheme();
  const pal = PALETTE[theme];
  const GREEN = pal.up;
  const RED = pal.down;

  useEffect(() => {
    let cancelled = false;
    setHistory(null);
    setFailed(false);
    getHistoricalPrices(ticker).then((bars) => {
      if (cancelled) return;
      if (bars && bars.length) setHistory(bars);
      else setFailed(true);
    });
    getCompanyProfile(ticker).then((res) => {
      if (!cancelled) setProfile(res?.data?.[0] ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [ticker]);

  // Mediile mobile se calculează pe TOT istoricul, ca MA 200 să existe și la începutul intervalului
  const ma50All = useMemo(() => (history ? movingAverage(history, 50) : []), [history]);
  const ma200All = useMemo(() => (history ? movingAverage(history, 200) : []), [history]);

  // Zilele din intervalul ales + prețul de referință (închiderea dinaintea intervalului)
  const view = useMemo(() => {
    if (!history || !history.length) return null;
    const last = parseDay(history[history.length - 1].date);
    const cfg = RANGES.find((r) => r.key === range)!;
    const start =
      range === "YTD"
        ? new Date(last.getFullYear(), 0, 1)
        : new Date(last.getTime() - (cfg.days ?? 0) * 86400000);
    let from = history.findIndex((b) => parseDay(b.date) > start);
    if (from < 0) from = 0;
    const daily = history.slice(from);
    const reference = from > 0 ? history[from - 1].close : daily[0].open;

    const groupSize = chartType === "candle" ? Math.ceil(daily.length / MAX_CANDLES) : 1;
    const bars = groupBars(daily, groupSize);
    // MA pentru fiecare bară afișată = MA din ultima zi a grupului
    const pickMA = (all: (number | null)[]) =>
      bars.map((_, i) => all[Math.min(from + (i + 1) * groupSize - 1, history.length - 1)]);
    return { bars, reference, groupSize, ma50: pickMA(ma50All), ma200: pickMA(ma200All), title: cfg.title };
  }, [history, range, chartType, ma50All, ma200All]);

  // Statistici pe 52 de săptămâni (ultimele ~252 zile de bursă)
  const yearStats = useMemo(() => {
    if (!history) return null;
    const year = history.slice(-252);
    return {
      high: Math.max(...year.map((b) => b.high)),
      low: Math.min(...year.map((b) => b.low)),
    };
  }, [history]);

  // Resetăm interacțiunea când se schimbă datele afișate
  useEffect(() => {
    setHoverIdx(null);
    setAnchorIdx(null);
  }, [range, chartType, ticker]);

  // ----------------------------- stări simple -------------------------------

  const card = "panel p-5 sm:p-6";

  if (failed) {
    return (
      <div className={card}>
        <h3 className="text-lg font-semibold mb-1">{ticker}</h3>
        <p className="text-sm text-muted-foreground">
          Graficul nu poate fi încărcat acum (probabil s-a atins limita zilnică de cereri FMP). Încearcă mai târziu.
        </p>
      </div>
    );
  }

  if (!view) {
    return (
      <div className={card}>
        <div className="h-8 w-40 bg-surface2 rounded mb-3 animate-pulse" />
        <div className="h-5 w-56 bg-surface2 rounded mb-6 animate-pulse" />
        <div className="rounded-xl bg-surface2 animate-pulse" style={{ height: TOTAL_HEIGHT }} />
      </div>
    );
  }

  // ----------------------------- geometrie ----------------------------------

  const { bars, reference, ma50, ma200 } = view;
  const n = bars.length;
  const plotW = Math.max(width - PAD_LEFT - PAD_RIGHT, 10);
  const step = plotW / n;
  const xAt = (i: number) => PAD_LEFT + (i + 0.5) * step;

  // Domeniul Y include și liniile MA vizibile și linia de referință
  const values: number[] = [reference];
  bars.forEach((b, i) => {
    if (chartType === "candle") values.push(b.high, b.low);
    else values.push(b.close);
    if (showMA50 && ma50[i] != null) values.push(ma50[i]!);
    if (showMA200 && ma200[i] != null) values.push(ma200[i]!);
  });
  let yMin = Math.min(...values);
  let yMax = Math.max(...values);
  const pad = (yMax - yMin) * 0.08 || yMax * 0.01 || 1;
  yMin -= pad;
  yMax += pad;
  const yAt = (v: number) => PAD_TOP + ((yMax - v) / (yMax - yMin)) * HEIGHT_PRICE;

  const volTop = PAD_TOP + HEIGHT_PRICE + GAP;
  const maxVol = Math.max(...bars.map((b) => b.volume), 1);
  const volH = (v: number) => (v / maxVol) * HEIGHT_VOLUME;

  // ----------------------------- ce afișăm sus ------------------------------

  const lastClose = bars[n - 1].close;
  // Prețul „live” vine din profil (cache 15 min); dacă lipsește, ultima închidere
  const livePrice = profile?.price ?? lastClose;

  const selecting = anchorIdx !== null && hoverIdx !== null && anchorIdx !== hoverIdx;
  const selFrom = selecting ? Math.min(anchorIdx!, hoverIdx!) : 0;
  const selTo = selecting ? Math.max(anchorIdx!, hoverIdx!) : 0;

  let headPrice: number;
  let headChange: number;
  let headBase: number;
  let headLabel: string;

  if (selecting) {
    headBase = bars[selFrom].close;
    headPrice = bars[selTo].close;
    headChange = headPrice - headBase;
    headLabel = `${fmtDay(bars[selFrom].date)} – ${fmtDay(bars[selTo].date)}`;
  } else if (hoverIdx !== null) {
    headBase = reference;
    headPrice = bars[hoverIdx].close;
    headChange = headPrice - reference;
    headLabel = view.groupSize > 1 ? `Săptămâna până la ${fmtDay(bars[hoverIdx].date)}` : fmtDay(bars[hoverIdx].date);
  } else {
    headBase = reference;
    headPrice = livePrice;
    headChange = livePrice - reference;
    headLabel = view.title;
  }

  const up = headChange >= 0;
  const color = up ? GREEN : RED;
  const rangeUp = lastClose >= reference;
  const lineColor = selecting ? color : rangeUp ? GREEN : RED;

  // ----------------------------- căi SVG ------------------------------------

  const linePath = bars.map((b, i) => `${i ? "L" : "M"}${xAt(i).toFixed(1)},${yAt(b.close).toFixed(1)}`).join("");
  const areaPath = `${linePath}L${xAt(n - 1).toFixed(1)},${PAD_TOP + HEIGHT_PRICE}L${xAt(0).toFixed(1)},${PAD_TOP + HEIGHT_PRICE}Z`;

  const maPath = (vals: (number | null)[]) => {
    let d = "";
    let pen = false;
    vals.forEach((v, i) => {
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  const yTicks = niceTicks(yMin, yMax);

  // Etichete pe axa X: la schimbarea zilei / lunii / anului, rărite la max ~6
  const xTicks = (() => {
    const key = (iso: string) => {
      const d = parseDay(iso);
      if (range === "1W") return iso;
      if (range === "5Y") return String(d.getFullYear());
      if (range === "1M" || range === "3M") return `${d.getFullYear()}-${Math.floor(d.getTime() / (7 * 86400000))}`;
      return `${d.getFullYear()}-${d.getMonth()}`;
    };
    const idx: number[] = [];
    bars.forEach((b, i) => {
      if (i > 0 && key(b.date) !== key(bars[i - 1].date)) idx.push(i);
    });
    const every = Math.ceil(idx.length / 6) || 1;
    return idx.filter((_, k) => k % every === 0).filter((i) => xAt(i) < PAD_LEFT + plotW - 20);
  })();

  // ----------------------------- interacțiune -------------------------------

  const indexFromEvent = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
    const x = e.clientX - rect.left - PAD_LEFT;
    return Math.max(0, Math.min(n - 1, Math.floor(x / step)));
  };

  const onMove = (e: React.PointerEvent<SVGRectElement>) => setHoverIdx(indexFromEvent(e));
  const onDown = (e: React.PointerEvent<SVGRectElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const i = indexFromEvent(e);
    setAnchorIdx(i);
    setHoverIdx(i);
  };
  const onUp = () => setAnchorIdx(null);
  const onLeave = () => {
    setHoverIdx(null);
    setAnchorIdx(null);
  };

  // Ziua pentru statistici: cea de sub cursor sau ultima
  const statBar = bars[hoverIdx ?? n - 1];

  const stats: { label: string; value: string }[] = [
    { label: "Deschidere", value: fmtPrice(statBar.open) },
    { label: "Maxim", value: fmtPrice(statBar.high) },
    { label: "Minim", value: fmtPrice(statBar.low) },
    { label: "Închidere", value: fmtPrice(statBar.close) },
    { label: "Volum", value: String(formatLargeNonMonetaryNumber(statBar.volume)) },
    { label: "Vol. mediu", value: profile ? String(formatLargeNonMonetaryNumber(profile.averageVolume)) : "–" },
    { label: "Maxim 52S", value: yearStats ? fmtPrice(yearStats.high) : "–" },
    { label: "Minim 52S", value: yearStats ? fmtPrice(yearStats.low) : "–" },
    { label: "Cap. bursieră", value: profile ? String(formatLargeMonetaryNumber(profile.marketCap)) : "–" },
    { label: "Beta", value: profile?.beta != null ? profile.beta.toFixed(2) : "–" },
    { label: "Dividend", value: profile?.lastDividend ? fmtPrice(profile.lastDividend) : "–" },
    { label: "Bursa", value: profile?.exchange ?? "–" },
  ];

  const chip = (active: boolean) =>
    `px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
      active ? "text-black" : "text-muted-foreground bg-surface2 hover:text-fg"
    }`;

  return (
    <div className={card}>
      {/* ---------- antet: simbol, preț, variație ---------- */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold tracking-tight">{ticker}</h3>
            {profile && <span className="text-sm text-muted-foreground truncate max-w-[16rem]">{profile.companyName}</span>}
          </div>
          <div className="text-3xl font-semibold tabular-nums mt-1">
            {fmtPrice(headPrice)}
            {profile?.currency && <span className="text-base text-muted-foreground ml-1">{profile.currency}</span>}
          </div>
          <div className="text-sm font-semibold tabular-nums" style={{ color }}>
            {fmtChange(headChange, headBase)}
            <span className="text-muted-foreground font-normal ml-2">{headLabel}</span>
          </div>
          {chartType === "candle" && hoverIdx !== null && !selecting && (
            <div className="text-xs text-muted-foreground tabular-nums mt-1">
              D {fmtPrice(statBar.open)} · Max {fmtPrice(statBar.high)} · Min {fmtPrice(statBar.low)} · Î{" "}
              {fmtPrice(statBar.close)}
            </div>
          )}
        </div>

        {/* comutatoare: tip grafic + medii mobile */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-surface2 rounded-full p-0.5">
            {(["line", "candle"] as ChartType[]).map((t) => (
              <button
                key={t}
                onClick={() => setChartType(t)}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  chartType === t ? "bg-surface text-fg shadow-sm" : "text-muted-foreground hover:text-fg"
                }`}
              >
                {t === "line" ? "Linie" : "Lumânări"}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowMA50((v) => !v)}
            className={chip(showMA50)}
            style={showMA50 ? { background: MA50_COLOR } : undefined}
          >
            MA 50
          </button>
          <button
            onClick={() => setShowMA200((v) => !v)}
            className={chip(showMA200)}
            style={showMA200 ? { background: MA200_COLOR } : undefined}
          >
            MA 200
          </button>
        </div>
      </div>

      {/* ---------- intervale ---------- */}
      <div className="flex justify-between sm:justify-start sm:gap-1 mt-4 mb-2">
        {RANGES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRange(r.key)}
            className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
              range === r.key ? "bg-surface2 text-fg" : "text-muted-foreground hover:text-fg"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* ---------- graficul ---------- */}
      <div ref={containerRef} className="w-full select-none">
        {width > 0 && (
          <svg width={width} height={TOTAL_HEIGHT} className="block" style={{ touchAction: "pan-y" }}>
            <defs>
              <linearGradient id={`fill-${ticker}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={lineColor} stopOpacity={0.35} />
                <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* grilă orizontală + prețuri în dreapta */}
            {yTicks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD_LEFT}
                  x2={PAD_LEFT + plotW}
                  y1={yAt(t)}
                  y2={yAt(t)}
                  stroke={pal.grid}
                />
                <text x={PAD_LEFT + plotW + 8} y={yAt(t) + 4} fill={pal.axis} fontSize={11}>
                  {fmtPrice(t)}
                </text>
              </g>
            ))}

            {/* linia de referință: închiderea dinaintea intervalului (ca „Prev Close” pe iOS) */}
            <line
              x1={PAD_LEFT}
              x2={PAD_LEFT + plotW}
              y1={yAt(reference)}
              y2={yAt(reference)}
              stroke={pal.axis}
              strokeDasharray="2 4"
            />

            {/* zona selectată (click + trage) */}
            {selecting && (
              <rect
                x={xAt(selFrom)}
                y={PAD_TOP}
                width={xAt(selTo) - xAt(selFrom)}
                height={HEIGHT_PRICE + GAP + HEIGHT_VOLUME}
                fill={color}
                opacity={0.12}
              />
            )}

            {/* prețul */}
            {chartType === "line" ? (
              <>
                <path d={areaPath} fill={`url(#fill-${ticker})`} />
                <path d={linePath} fill="none" stroke={lineColor} strokeWidth={2} strokeLinejoin="round" />
              </>
            ) : (
              bars.map((b, i) => {
                const c = b.close >= b.open ? GREEN : RED;
                const bodyTop = yAt(Math.max(b.open, b.close));
                const bodyH = Math.max(Math.abs(yAt(b.open) - yAt(b.close)), 1);
                const bw = Math.max(step * 0.65, 1);
                const dim = selecting && (i < selFrom || i > selTo);
                return (
                  <g key={b.date} opacity={dim ? 0.35 : 1}>
                    <line x1={xAt(i)} x2={xAt(i)} y1={yAt(b.high)} y2={yAt(b.low)} stroke={c} strokeWidth={1} />
                    <rect x={xAt(i) - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={c} rx={bw > 4 ? 1 : 0} />
                  </g>
                );
              })
            )}

            {/* medii mobile */}
            {showMA50 && <path d={maPath(ma50)} fill="none" stroke={MA50_COLOR} strokeWidth={1.5} />}
            {showMA200 && <path d={maPath(ma200)} fill="none" stroke={MA200_COLOR} strokeWidth={1.5} />}

            {/* volum */}
            {bars.map((b, i) => {
              const h = volH(b.volume);
              const bw = Math.max(step * 0.7, 1);
              const active = hoverIdx === i || (selecting && i >= selFrom && i <= selTo);
              return (
                <rect
                  key={`v-${b.date}`}
                  x={xAt(i) - bw / 2}
                  y={volTop + HEIGHT_VOLUME - h}
                  width={bw}
                  height={h}
                  fill={b.close >= b.open ? GREEN : RED}
                  opacity={active ? 0.9 : 0.35}
                />
              );
            })}

            {/* axa X */}
            {xTicks.map((i) => (
              <text
                key={`x-${i}`}
                x={xAt(i)}
                y={TOTAL_HEIGHT - 6}
                fill={pal.axis}
                fontSize={11}
                textAnchor="middle"
              >
                {fmtTick(bars[i].date, range)}
              </text>
            ))}

            {/* cursor: linie verticală + punct (și la ancora selecției) */}
            {[selecting ? selFrom : null, hoverIdx]
              .filter((i): i is number => i !== null)
              .map((i, k) => (
                <g key={`c-${k}`} pointerEvents="none">
                  <line
                    x1={xAt(i)}
                    x2={xAt(i)}
                    y1={PAD_TOP}
                    y2={volTop + HEIGHT_VOLUME}
                    stroke={pal.cursor}
                    strokeWidth={1}
                  />
                  <circle
                    cx={xAt(i)}
                    cy={yAt(bars[i].close)}
                    r={5}
                    fill={selecting ? color : lineColor}
                    stroke={pal.surface}
                    strokeWidth={2}
                  />
                </g>
              ))}

            {/* suprafață invizibilă care prinde mouse-ul / degetul */}
            <rect
              x={PAD_LEFT}
              y={0}
              width={plotW}
              height={TOTAL_HEIGHT}
              fill="transparent"
              style={{ cursor: "crosshair" }}
              onPointerMove={onMove}
              onPointerDown={onDown}
              onPointerUp={onUp}
              onPointerLeave={onLeave}
            />
          </svg>
        )}
      </div>

      <p className="text-xs text-muted-foreground mt-1">
        Sfat: ține apăsat și trage peste grafic ca să compari două zile.
        {view.groupSize > 1 && ` Fiecare lumânare = ${view.groupSize} zile de bursă.`}
      </p>

      {/* ---------- statistici ---------- */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 mt-4 border-t border-line pt-3">
        {stats.map((s) => (
          <div key={s.label} className="flex justify-between py-1.5 border-b border-line/60 text-sm">
            <span className="text-muted-foreground">{s.label}</span>
            <span className="font-semibold tabular-nums">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StockChart;

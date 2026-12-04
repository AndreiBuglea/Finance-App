import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, History } from "lucide-react";
import { Purchase, averageCost } from "../../Models/Portfolio";
import { portfolioPurchasesGetAPI } from "../../Services/PortfolioService";
import Spinner from "../Spinner/Spinner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Badge } from "@/Components/ui/badge";

const money = (v: number) =>
  "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qty = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 4 });
// backend-ul salvează data în UTC, dar o trimite fără „Z”; o adăugăm ca ora să fie afișată corect (ora României)
const fmtDate = (iso: string | null) =>
  iso
    ? new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "Z").toLocaleString("ro-RO", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "dată necunoscută";

// O valoare mică: etichetă + număr (la fel ca în cardurile din portofoliu)
const Stat = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className="rounded-lg bg-muted/60 px-3 py-2">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className={`mt-0.5 font-semibold tabular-nums ${className}`}>{children}</div>
  </div>
);

// Subpagina /company/:ticker/trade-history: istoricul complet de cumpărări și vânzări pentru o acțiune
const TradeHistory = () => {
  const ticker = useOutletContext<string>();
  const [trades, setTrades] = useState<Purchase[] | null>(null);

  useEffect(() => {
    portfolioPurchasesGetAPI().then((res) => {
      const all = res?.data ?? [];
      setTrades(all.filter((t) => t.symbol.toUpperCase() === ticker.toUpperCase()));
    });
  }, [ticker]);

  if (trades === null) return <Spinner />;

  const buys = trades.filter((t) => t.type !== "SELL");
  const sells = trades.filter((t) => t.type === "SELL");
  const total = (list: Purchase[]) => list.reduce((s, t) => s + t.shares * t.pricePerShare, 0);
  const { avgPrice, realized } = averageCost(trades);

  // cele mai noi sus; cele fără dată (completate manual) la final
  const ordered = [...trades].sort((a, b) => {
    if (!a.purchasedAt || !b.purchasedAt) return (b.purchasedAt ? 1 : 0) - (a.purchasedAt ? 1 : 0) || b.id - a.id;
    return b.purchasedAt.localeCompare(a.purchasedAt) || b.id - a.id;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Istoric cumpărări / vânzări {ticker}</CardTitle>
        <CardDescription>Toate tranzacțiile tale cu această acțiune, cu prețul fiecăreia.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {trades.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed px-6 py-10 text-center">
            <History className="size-6 text-muted-foreground" />
            <p className="mt-3 font-semibold">Nu ai nicio tranzacție cu {ticker}.</p>
            <p className="mt-1 text-sm text-muted-foreground">Cumpără acțiuni din tab-ul „Profilul companiei”.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
              <Stat label={`Cumpărări (${buys.length})`}>{money(total(buys))}</Stat>
              <Stat label={`Vânzări (${sells.length})`}>{money(total(sells))}</Stat>
              <Stat label="Preț mediu cumpărare">{avgPrice !== null ? money(avgPrice) : "–"}</Stat>
              <Stat
                label="Profit / pierdere realizat(ă)"
                className={sells.length === 0 ? "" : realized >= 0 ? "text-up" : "text-down"}
              >
                {sells.length === 0 ? "–" : `${realized >= 0 ? "+" : "−"}${money(Math.abs(realized))}`}
              </Stat>
            </div>

            {/* aceeași listă ca „Cumpărări” din /search, acum cu vânzările incluse */}
            <ul className="divide-y rounded-lg border text-sm">
              {ordered.map((t) => {
                const sell = t.type === "SELL";
                return (
                  <li key={t.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full ${
                          sell ? "bg-down/10 text-down" : "bg-up/10 text-up"
                        }`}
                      >
                        {sell ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium tabular-nums">
                          <Badge variant="outline" className={sell ? "text-down" : "text-up"}>
                            {sell ? "Vânzare" : "Cumpărare"}
                          </Badge>
                          {qty(t.shares)} acț. × {money(t.pricePerShare)}
                        </div>
                        <div className="text-xs text-muted-foreground">{fmtDate(t.purchasedAt)}</div>
                      </div>
                    </div>
                    <div className="font-semibold tabular-nums">{money(t.shares * t.pricePerShare)}</div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TradeHistory;

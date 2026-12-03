import React, { SyntheticEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { PortfolioGet, Purchase } from "../../../Models/Portfolio";
import DeletePortfolio from "../DeletePortfolio/DeletePortfolio";
import { portfolioManualPurchaseAPI } from "../../../Services/PortfolioService";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/Components/ui/card";
import { Avatar, AvatarFallback } from "@/Components/ui/avatar";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/Components/ui/collapsible";

interface Props {
  portfolioValue: PortfolioGet;
  onPortfolioDelete: (e: SyntheticEvent) => void;
  purchases: Purchase[];
  currentPrice?: number;          // din cache-ul FMP; lipsește dacă nu l-am încărcat încă
  onPurchasesChanged: () => void; // reîncarcă istoricul după completarea manuală a prețului
}

const money = (v: number) =>
  "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qty = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 4 });
const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" }) : "dată necunoscută";

// O valoare mică: etichetă + număr
const Stat = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className="rounded-lg bg-muted/60 px-3 py-2">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className={`mt-0.5 font-semibold tabular-nums ${className}`}>{children}</div>
  </div>
);

// Card pentru o acțiune din portofoliu (shadcn/ui: Card, Avatar, Badge, Collapsible, Input, Button)
const CardPortfolio = ({ portfolioValue, onPortfolioDelete, purchases, currentPrice, onPurchasesChanged }: Props) => {
  const [manualPrice, setManualPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const shares = Number(portfolioValue.shares) || 0;

  // Preț mediu de cumpărare = Σ(acțiuni × preț) / Σ acțiuni (din istoric)
  const boughtShares = purchases.reduce((s, p) => s + p.shares, 0);
  const avgPrice = boughtShares > 0 ? purchases.reduce((s, p) => s + p.shares * p.pricePerShare, 0) / boughtShares : null;
  // Acțiuni fără preț înregistrat (cumpărate înainte să existe istoricul)
  const untracked = Math.max(0, Math.round((shares - boughtShares) * 10000) / 10000);

  const cost = avgPrice !== null ? avgPrice * shares : null;
  const value = currentPrice !== undefined ? currentPrice * shares : null;
  const pl = cost !== null && value !== null ? value - cost : null;
  const plPct = pl !== null && cost ? (pl / cost) * 100 : null;

  const saveManualPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(manualPrice);
    if (!(price > 0)) {
      toast.warning("Introdu un preț valid.");
      return;
    }
    setSaving(true);
    const res = await portfolioManualPurchaseAPI(portfolioValue.symbom, untracked, price);
    setSaving(false);
    if (res) {
      toast.success(`Prețul de cumpărare pentru ${portfolioValue.symbom} a fost salvat.`);
      setManualPrice("");
      onPurchasesChanged();
    }
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <Link to={`/company/${portfolioValue.symbom}/company-profile`} className="group flex min-w-0 items-center gap-3">
          <Avatar size="lg" className="rounded-lg after:rounded-lg">
            <AvatarFallback className="rounded-lg bg-primary/15 text-[11px] font-bold text-foreground">
              {portfolioValue.symbom.slice(0, 4)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-1 font-semibold">
              {portfolioValue.symbom}
              <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
            </CardTitle>
            <CardDescription className="truncate">{portfolioValue.companyName}</CardDescription>
          </div>
        </Link>
        <CardAction>
          <DeletePortfolio onPortfolioDelete={onPortfolioDelete} portfolioValue={portfolioValue.symbom} />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* acțiuni deținute + prețul (mediu) de cumpărare */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <Stat label="Acțiuni deținute">{qty(shares)}</Stat>
          <Stat label="Preț mediu cumpărare">{avgPrice !== null ? money(avgPrice) : "–"}</Stat>
          <Stat label="Cost total">{cost !== null ? money(cost) : "–"}</Stat>
          <Stat label="Profit / pierdere" className={pl === null ? "" : pl >= 0 ? "text-up" : "text-down"}>
            {pl !== null ? (
              <span className="inline-flex items-center gap-1">
                {pl >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                {pl >= 0 ? "+" : "−"}{money(Math.abs(pl))} ({plPct!.toFixed(1)}%)
              </span>
            ) : "–"}
          </Stat>
        </div>

        {/* acțiuni vechi fără preț: îl poți completa */}
        {shares > 0 && untracked > 0 && (
          <form onSubmit={saveManualPrice} className="rounded-lg border border-dashed border-amber-500/50 bg-amber-500/5 p-3">
            <p className="text-xs text-muted-foreground">
              {qty(untracked)} acțiuni nu au prețul de cumpărare salvat. Cu cât le-ai cumpărat?
            </p>
            <div className="mt-2 flex gap-2">
              <Input
                type="number"
                step="0.01"
                min="0"
                value={manualPrice}
                onChange={(e) => setManualPrice(e.target.value)}
                placeholder="preț / acțiune ($)"
              />
              <Button type="submit" variant="outline" disabled={saving}>
                {saving ? "..." : "Salvează"}
              </Button>
            </div>
          </form>
        )}

        {/* istoricul cumpărărilor: fiecare cumpărare cu prețul ei */}
        {purchases.length > 0 && (
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="group w-full justify-between px-1 text-muted-foreground">
                Cumpărări ({purchases.length})
                <ChevronDown className="transition group-data-[state=open]:rotate-180" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="mt-1 divide-y rounded-lg border text-sm">
                {[...purchases].reverse().map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2">
                    <div>
                      <div className="font-medium tabular-nums">
                        {qty(p.shares)} acț. × {money(p.pricePerShare)}
                      </div>
                      <div className="text-xs text-muted-foreground">{fmtDate(p.purchasedAt)}</div>
                    </div>
                    <div className="font-semibold tabular-nums">{money(p.shares * p.pricePerShare)}</div>
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>

      {portfolioValue.industry && (
        <CardFooter className="py-3">
          <Badge variant="secondary" className="max-w-full truncate">{portfolioValue.industry}</Badge>
        </CardFooter>
      )}
    </Card>
  );
};

export default CardPortfolio;

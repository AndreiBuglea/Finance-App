export type PortfolioGet = {
    iD: number;
    symbom: string;
    companyName: string;
    purchase: number;
    lastDiv: number;
    industry: string;
    marketCap:number;
    comments: any;
    shares: number;
}
//modific cum am in api Stocks?

export type PortfolioPost = {
    symbol: string;
    shares: number;
    price?: number;
}

// O tranzacție din istoric (cumpărare sau vânzare).
// purchasedAt = null -> preț completat manual (dată necunoscută)
export type Purchase = {
    id: number;
    symbol: string;
    shares: number;
    pricePerShare: number;
    purchasedAt: string | null;
    type: "BUY" | "SELL";
}

// Prețul mediu de cumpărare al acțiunilor încă deținute (metoda costului mediu, ca în backend):
// cumpărarea adaugă acțiuni + cost, vânzarea scoate acțiuni la prețul mediu,
// iar la 0 acțiuni următoarea cumpărare pornește o medie nouă.
export const averageCost = (trades: Purchase[]) => {
    let shares = 0, cost = 0, realized = 0;
    const ordered = [...trades].sort((a, b) => {
        if (!a.purchasedAt || !b.purchasedAt) return (a.purchasedAt ? 1 : 0) - (b.purchasedAt ? 1 : 0) || a.id - b.id;
        return a.purchasedAt.localeCompare(b.purchasedAt) || a.id - b.id;
    });
    for (const t of ordered) {
        if (t.type === "SELL") {
            if (shares <= 0) continue;
            const sold = Math.min(t.shares, shares);
            const avg = cost / shares;
            realized += sold * (t.pricePerShare - avg); // profitul/pierderea realizat(ă) la vânzare
            cost -= avg * sold;
            shares -= sold;
            if (shares <= 0.0001) { shares = 0; cost = 0; }
        } else {
            shares += t.shares;
            cost += t.shares * t.pricePerShare;
        }
    }
    return { netShares: shares, avgPrice: shares > 0 ? cost / shares : null, realized };
};
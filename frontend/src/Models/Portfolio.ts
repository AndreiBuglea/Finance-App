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

// O cumpărare din istoric. purchasedAt = null -> preț completat manual (dată necunoscută)
export type Purchase = {
    id: number;
    symbol: string;
    shares: number;
    pricePerShare: number;
    purchasedAt: string | null;
}
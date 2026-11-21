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
    
}
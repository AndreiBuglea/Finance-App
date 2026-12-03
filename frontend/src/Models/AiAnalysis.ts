// Tipuri pentru analistul AI al portofoliului (răspunsul de la POST /api/ai/portfolio-analysis)

export type AiAction = "BUY" | "SELL" | "HOLD";

// Datele de piață pe care frontend-ul le trimite (calculate din cache-ul FMP)
export interface MarketData {
  symbol: string;
  companyName?: string;
  sector?: string;
  industry?: string;
  price?: number;
  change1dPct?: number;
  change1mPct?: number;
  change3mPct?: number;
  change1yPct?: number;
  high52w?: number;
  low52w?: number;
  ma50?: number;
  ma200?: number;
  beta?: number;
}

export interface PortfolioAnalysisRequest {
  budget?: number;
  market: MarketData[];
}

export interface HoldingSnapshot {
  symbol: string;
  companyName: string;
  sector: string;
  shares: number;
  avgBuyPrice: number | null;
  currentPrice: number | null;
  value: number | null;
  cost: number | null;
  profitLoss: number | null;
  profitLossPct: number | null;
  weightPct: number | null;
}

export interface PortfolioSnapshot {
  totalValue: number;
  totalCost: number | null;
  totalProfitLoss: number | null;
  totalProfitLossPct: number | null;
  holdings: HoldingSnapshot[];
  sectors: { sector: string; value: number; pct: number }[];
}

export interface StockRecommendation {
  symbol: string;
  action: AiAction;
  confidence: number;
  sentiment: "pozitiv" | "neutru" | "negativ";
  reason: string;
  targetPrice: number | null;
}

export interface AiPortfolioAnalysis {
  summary: string;
  portfolioScore: number;
  riskLevel: "scăzut" | "mediu" | "ridicat";
  marketSentiment: { label: "pozitiv" | "neutru" | "negativ"; score: number; explanation: string };
  stocks: StockRecommendation[];
  sectorAllocation: { sector: string; recommendedPct: number; comment: string }[];
  budgetPlan: { target: string; amount: number; reason: string }[];
  tips: string[];
  risks: string[];
}

export interface PortfolioAnalysisResponse {
  generatedAt: string;
  model: string;
  usedWebSearch: boolean;
  budget: number | null;
  portfolio: PortfolioSnapshot;
  analysis: AiPortfolioAnalysis;
  sources: { title: string; url: string }[];
}

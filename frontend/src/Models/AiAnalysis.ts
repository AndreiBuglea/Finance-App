export type AiAction = "BUY" | "SELL" | "HOLD";

export interface AnalyzeStockRequest {
  ticker: string;
  currentPrice: number;
  buyPrice: number;
  quantity: number;
  changePercent1d?: number;
  changePercent1m?: number;
}

export interface AnalyzeStockResponse {
  action: AiAction;
  reason: string;
  profitLossPercent: number;
}
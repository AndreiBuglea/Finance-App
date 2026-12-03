import axios from "axios";
import { PortfolioAnalysisRequest, PortfolioAnalysisResponse } from "../Models/AiAnalysis";

const api = "http://localhost:5206/api/ai";

// Analiza AI a întregului portofoliu. Poate dura 10-60 secunde (modelul caută știri pe Google).
// Erorile NU sunt transformate în toast aici: componenta le afișează în pagină.
export const portfolioAnalysisAPI = async (payload: PortfolioAnalysisRequest) => {
  return await axios.post<PortfolioAnalysisResponse>(`${api}/portfolio-analysis`, payload, {
    timeout: 180_000,
  });
};

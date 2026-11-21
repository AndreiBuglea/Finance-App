import axios from "axios";
import { AnalyzeStockRequest, AnalyzeStockResponse } from "../Models/AiAnalysis";
import { handleError } from "../Helpers/ErrorHandler";

const api = "http://localhost:5206/api/ai";

export const analyzeStockAPI = async (payload: AnalyzeStockRequest) => {
  try {
    const data = await axios.post<AnalyzeStockResponse>(
      `${api}/analyze-stock`,
      payload
    );
    return data;
  } catch (error) {
    handleError(error);
  }
};
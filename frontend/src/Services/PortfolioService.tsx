import axios from "axios";
import { PortfolioGet, PortfolioPost } from "../Models/Portfolio";
import { handleError } from "../Helpers/ErrorHandler";

const api = "http://localhost:5206/api/portfolio";

export const portfolioAddAPI = async (symbol: string, shares: number=0) => {
    try {
        const data = await axios.post<PortfolioPost>(api + "/", {
            symbol: symbol,
            shares: shares
        });
        return data;
    } catch (error) {
        handleError(error);
    }
};

export const portfolioUpdateAPI = async (symbol: string, shares: number) => {
    try {
        const data = await axios.put<PortfolioPost>(api + "/", {
            symbol: symbol,
            shares: shares
        });
        return data;
    } catch (error) {
        handleError(error);
    }
};

export const portfolioDeleteAPI = async (symbom: string) => {
    try {
        const data = await axios.delete<PortfolioPost>(api + `/?symbol=${symbom}`);
        return data;
    } catch (error) {
        handleError(error);
    }
};

export const portfolioGetAPI = async () => {
    try {
        const data = await axios.get<PortfolioGet[]>(api);
        return data;
    } catch (error) {
        handleError(error);
    }
};
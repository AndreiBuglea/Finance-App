import axios from "axios";
import { PortfolioGet, PortfolioPost, Purchase } from "../Models/Portfolio";
import { handleError } from "../Helpers/ErrorHandler";

const api = "http://localhost:5206/api/portfolio";

// price = prețul pe acțiune la cumpărare; dacă e trimis, cumpărarea se salvează în istoric
export const portfolioAddAPI = async (symbol: string, shares: number = 0, price?: number) => {
    try {
        const data = await axios.post<PortfolioPost>(api + "/", {
            symbol: symbol,
            shares: shares,
            price: price,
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

// VÂNZARE: scade acțiunile și salvează vânzarea în istoric (dacă vinzi tot, istoricul rămâne)
export const portfolioSellAPI = async (symbol: string, shares: number, price: number) => {
    try {
        return await axios.post<{ shares: number }>(api + "/sell", { symbol, shares, price });
    } catch (error) {
        handleError(error);
    }
};

// Istoricul tranzacțiilor: cumpărări + vânzări (toate acțiunile utilizatorului)
export const portfolioPurchasesGetAPI = async () => {
    try {
        return await axios.get<Purchase[]>(api + "/purchases");
    } catch (error) {
        handleError(error);
    }
};

// Prețul completat manual pentru acțiuni cumpărate înainte să existe istoricul
export const portfolioManualPurchaseAPI = async (symbol: string, shares: number, pricePerShare: number) => {
    try {
        return await axios.post<Purchase>(api + "/purchases", { symbol, shares, pricePerShare });
    } catch (error) {
        handleError(error);
    }
};

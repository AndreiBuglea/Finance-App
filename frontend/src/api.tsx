import { CompanyBalanceSheet, CompanyCashFlow, CompanyIncomeStatement, CompanyKeyMetrics, CompanyProfile, CompanySearch } from "./company"

// ---------------------------------------------------------------------------
// Toate cererile către Financial Modeling Prep (FMP) trec prin cachedGet().
//
// De ce: planul gratuit FMP are o limită de cereri pe zi (după ea primești 429,
// pe care browserul îl raportează ca eroare CORS). Ca să cerem cât mai puțin:
//
// 1. Folosim fetch() simplu, NU axios. Axios are interceptorul din useAuth care
//    pune token-ul JWT pe cereri; un header Authorization face browserul să
//    trimită întâi o cerere OPTIONS („preflight”), deci 2 cereri în loc de 1
//    (și token-ul nostru ar ajunge degeaba la FMP).
// 2. Răspunsurile se salvează în localStorage cu un timp de expirare (TTL).
//    Până expiră, nu mai cerem nimic de la FMP, nici după refresh.
// 3. Cererile identice făcute în același timp se unesc într-una singură
//    (ex. CompanyPage și CompanyProfile cer amândouă profilul, iar
//    React.StrictMode rulează fiecare useEffect de 2 ori în development).
// ---------------------------------------------------------------------------

const FMP = "https://financialmodelingprep.com/stable";
const API_KEY = process.env.REACT_APP_API_KEY;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const CACHE_PREFIX = "fmp-cache:";

type CacheEntry<T> = {
    savedAt: number;
    data: T;
}

// cererile aflate „în zbor”, după cheie (URL-ul fără apikey)
const inFlight = new Map<string, Promise<unknown>>();

const readCache = <T,>(key: string, ttl: number): T | undefined => {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key);
        if (!raw) return undefined;
        const entry: CacheEntry<T> = JSON.parse(raw);
        if (Date.now() - entry.savedAt > ttl) return undefined;
        return entry.data;
    } catch {
        return undefined;
    }
}

const writeCache = <T,>(key: string, data: T) => {
    const value = JSON.stringify({ savedAt: Date.now(), data } as CacheEntry<T>);
    try {
        localStorage.setItem(CACHE_PREFIX + key, value);
    } catch {
        // localStorage plin: golim cache-ul FMP și mai încercăm o dată
        clearFmpCache();
        try { localStorage.setItem(CACHE_PREFIX + key, value); } catch { }
    }
}

export const clearFmpCache = () => {
    Object.keys(localStorage)
        .filter((k) => k.startsWith(CACHE_PREFIX))
        .forEach((k) => localStorage.removeItem(k));
}

// GET cu cache. Întoarce { data }, la fel ca axios, ca restul codului să rămână neschimbat.
const cachedGet = async <T,>(path: string, ttl: number): Promise<{ data: T }> => {
    const cached = readCache<T>(path, ttl);
    if (cached !== undefined) return { data: cached };

    let request = inFlight.get(path) as Promise<T> | undefined;
    if (!request) {
        const separator = path.includes("?") ? "&" : "?";
        request = fetch(`${FMP}/${path}${separator}apikey=${API_KEY}`)
            .then(async (res) => {
                if (!res.ok) throw new Error(`FMP request failed with status code ${res.status}`);
                const data = (await res.json()) as T;
                // FMP întoarce uneori 200 cu un mesaj de eroare în loc de date; pe acelea nu le salvăm
                if (data && typeof data === "object" && "Error Message" in (data as object)) {
                    throw new Error(String((data as any)["Error Message"]));
                }
                writeCache(path, data);
                return data;
            })
            .finally(() => inFlight.delete(path));
        inFlight.set(path, request);
    }
    return { data: await request };
}

// același simbol scris diferit ("aapl" / "AAPL") trebuie să folosească aceeași intrare din cache
const sym = (symbol: string) => encodeURIComponent(symbol.trim().toUpperCase());

// ---------------------------------------------------------------------------

export const searchCompanies = async (query: string) => {
    try{
        const q = encodeURIComponent(query.trim().toLowerCase());
        return await cachedGet<CompanySearch[]>(`search-symbol?query=${q}`, 24 * HOUR);
    } catch (error: any) {
        console.log("error message: ", error.message);
        return error.message as string;
    }
}

// Profilul conține și prețul curent, deci îl păstrăm doar 15 minute
export const getCompanyProfile = async (query: string) => {
    try{
        return await cachedGet<CompanyProfile[]>(`profile?symbol=${sym(query)}`, 15 * MINUTE);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

export const getKeyMetrics = async (query: string) => {
    try{
        return await cachedGet<CompanyKeyMetrics[]>(`key-metrics-ttm?symbol=${sym(query)}`, 12 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

// Situațiile financiare se schimbă o dată pe trimestru -> 24h e mai mult decât suficient
export const getIncomeStatement = async (query: string) => {
    try{
        return await cachedGet<CompanyIncomeStatement[]>(`income-statement?symbol=${sym(query)}`, 24 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

export const getBalanceSheet = async (query: string) => {
    try{
        return await cachedGet<CompanyBalanceSheet[]>(`balance-sheet-statement?symbol=${sym(query)}`, 24 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

export const getCashflowStatement = async (query: string) => {
    try{
        return await cachedGet<CompanyCashFlow[]>(`cash-flow-statement?symbol=${sym(query)}`, 24 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

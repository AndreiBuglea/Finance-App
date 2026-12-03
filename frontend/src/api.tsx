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
// `transform` (opțional) micșorează răspunsul ÎNAINTE să fie salvat în localStorage.
const cachedGet = async <T,>(path: string, ttl: number, transform?: (raw: any) => T): Promise<{ data: T }> => {
    const cached = readCache<T>(path, ttl);
    if (cached !== undefined) return { data: cached };

    let request = inFlight.get(path) as Promise<T> | undefined;
    if (!request) {
        const separator = path.includes("?") ? "&" : "?";
        request = fetch(`${FMP}/${path}${separator}apikey=${API_KEY}`)
            .then(async (res) => {
                if (!res.ok) throw new Error(res.status === 429 ? "Limita zilnică de cereri FMP a fost atinsă. Încearcă mai târziu." : `Cererea către FMP a eșuat (cod ${res.status})`);
                const raw = await res.json();
                // FMP întoarce uneori 200 cu un mesaj de eroare în loc de date; pe acelea nu le salvăm
                if (raw && typeof raw === "object" && "Error Message" in (raw as object)) {
                    throw new Error(String((raw as any)["Error Message"]));
                }
                const data = (transform ? transform(raw) : raw) as T;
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
        // „Failed to fetch” (TypeError) = fără conexiune sau limita FMP atinsă (browserul o vede ca eroare CORS)
        if (error instanceof TypeError) {
            return "Nu am putut căuta companii. Verifică conexiunea sau încearcă mai târziu (posibil limita zilnică FMP).";
        }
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

// Prețul din cache-ul profilului (fără cerere FMP). Acceptăm un preț de până la 24h,
// e folosit doar pentru afișarea profitului în cardurile din portofoliu.
export const peekCompanyPrice = (query: string): number | undefined =>
    readCache<CompanyProfile[]>(`profile?symbol=${sym(query)}`, 24 * HOUR)?.[0]?.price;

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
        return await cachedGet<CompanyIncomeStatement[]>(`income-statement?symbol=${sym(query)}`, 150 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

export const getBalanceSheet = async (query: string) => {
    try{
        return await cachedGet<CompanyBalanceSheet[]>(`balance-sheet-statement?symbol=${sym(query)}`, 150 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

export const getCashflowStatement = async (query: string) => {
    try{
        return await cachedGet<CompanyCashFlow[]>(`cash-flow-statement?symbol=${sym(query)}`, 150 * HOUR);
    }catch(error: any){
        console.log("error message from API", error.message);
    }
}

// ---------------------------------------------------------------------------
// Istoric de prețuri zilnice (EOD) pentru graficul din CompanyProfile.
// O SINGURĂ cerere aduce ~5 ani; toate intervalele graficului (1S ... 5A) se taie
// local din aceleași date. Planul gratuit FMP nu permite date intraday.
// ---------------------------------------------------------------------------

export type PriceBar = {
    date: string;   // "2026-11-20"
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

// În cache păstrăm doar [data, open, high, low, close, volum] (~4x mai puțin spațiu
// decât răspunsul complet FMP, care are ~12 câmpuri pe zi).
type CompactBar = [string, number, number, number, number, number];

export const getHistoricalPrices = async (query: string): Promise<PriceBar[] | undefined> => {
    try {
        const result = await cachedGet<CompactBar[]>(
            `historical-price-eod/full?symbol=${sym(query)}`,
            6 * HOUR, // un preț de închidere nou apare o dată pe zi
            (raw: any[]) =>
                (Array.isArray(raw) ? raw : [])
                    .map((r): CompactBar => [r.date, r.open, r.high, r.low, r.close, r.volume ?? 0])
                    .reverse() // FMP le dă de la cea mai nouă la cea mai veche
        );
        return result.data.map(([date, open, high, low, close, volume]) => ({ date, open, high, low, close, volume }));
    } catch (error: any) {
        console.log("error message from API", error.message);
    }
}

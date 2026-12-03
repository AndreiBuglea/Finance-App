import { getCompanyProfile, getHistoricalPrices, PriceBar } from "../api";
import { MarketData } from "../Models/AiAnalysis";

// Calculează, pentru o acțiune, datele de piață trimise analistului AI.
// Folosește aceleași funcții (cu cache) ca graficul: dacă ai deschis deja pagina
// companiei recent, nu se mai face nicio cerere FMP.

const round = (v: number | undefined, d = 2) =>
  v === undefined || !isFinite(v) ? undefined : Math.round(v * 10 ** d) / 10 ** d;

// Închiderea de acum ~`days` zile (ultima zi de bursă de dinainte)
const closeDaysAgo = (bars: PriceBar[], days: number) => {
  if (!bars.length) return undefined;
  const last = new Date(bars[bars.length - 1].date + "T00:00:00").getTime();
  const target = last - days * 86400000;
  for (let i = bars.length - 1; i >= 0; i--) {
    if (new Date(bars[i].date + "T00:00:00").getTime() <= target) return bars[i].close;
  }
  return undefined;
};

const average = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined);

const pctChange = (now: number | undefined, then: number | undefined) =>
  now !== undefined && then ? ((now - then) / then) * 100 : undefined;

export const buildMarketData = async (symbol: string): Promise<MarketData> => {
  const [profileRes, bars] = await Promise.all([
    getCompanyProfile(symbol).catch(() => undefined),
    getHistoricalPrices(symbol).catch(() => undefined),
  ]);
  const profile = profileRes?.data?.[0];
  const history = bars ?? [];
  const price = profile?.price ?? history[history.length - 1]?.close;

  const year = history.slice(-252);
  const closes = history.map((b) => b.close);

  return {
    symbol,
    companyName: profile?.companyName,
    sector: profile?.sector,
    industry: profile?.industry,
    price: round(price),
    change1dPct: round(profile?.changePercentage),
    change1mPct: round(pctChange(price, closeDaysAgo(history, 30))),
    change3mPct: round(pctChange(price, closeDaysAgo(history, 91))),
    change1yPct: round(pctChange(price, closeDaysAgo(history, 365))),
    high52w: round(year.length ? Math.max(...year.map((b) => b.high)) : undefined),
    low52w: round(year.length ? Math.min(...year.map((b) => b.low)) : undefined),
    ma50: round(closes.length >= 50 ? average(closes.slice(-50)) : undefined),
    ma200: round(closes.length >= 200 ? average(closes.slice(-200)) : undefined),
    beta: round(profile?.beta),
  };
};

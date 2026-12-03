// Traduceri pentru valori care vin în engleză de la FMP.
// (Descrierea companiei nu poate fi tradusă aici: e text liber, ar necesita un serviciu de traducere.)

const SECTORS: Record<string, string> = {
  "Technology": "Tehnologie",
  "Healthcare": "Sănătate",
  "Financial Services": "Servicii financiare",
  "Consumer Cyclical": "Bunuri de consum ciclice",
  "Consumer Defensive": "Bunuri de consum de bază",
  "Communication Services": "Servicii de comunicații",
  "Industrials": "Industrie",
  "Energy": "Energie",
  "Utilities": "Utilități",
  "Real Estate": "Imobiliare",
  "Basic Materials": "Materii prime",
};

export const translateSector = (sector?: string) => (sector && SECTORS[sector]) || sector || "–";

// Perioada din situațiile financiare: FY = an fiscal, Q1..Q4 = trimestre
export const translatePeriod = (period?: string) => {
  if (!period) return "–";
  if (period === "FY") return "An fiscal";
  const q = /^Q([1-4])$/.exec(period);
  return q ? `Trimestrul ${q[1]}` : period;
};

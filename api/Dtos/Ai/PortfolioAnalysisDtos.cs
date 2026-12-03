using System.Collections.Generic;

namespace api.Dtos.Ai
{
    // Ce trimite frontend-ul: bugetul opțional + datele de piață pe care le are deja
    // în cache-ul FMP (așa nu consumăm cereri FMP în plus din backend).
    public class PortfolioAnalysisRequestDto
    {
        public decimal? Budget { get; set; }
        public List<MarketDataDto> Market { get; set; } = new();
    }

    public class MarketDataDto
    {
        public string Symbol { get; set; } = string.Empty;
        public string? CompanyName { get; set; }
        public string? Sector { get; set; }
        public string? Industry { get; set; }
        public decimal? Price { get; set; }
        public decimal? Change1dPct { get; set; }
        public decimal? Change1mPct { get; set; }
        public decimal? Change3mPct { get; set; }
        public decimal? Change1yPct { get; set; }
        public decimal? High52w { get; set; }
        public decimal? Low52w { get; set; }
        public decimal? Ma50 { get; set; }
        public decimal? Ma200 { get; set; }
        public decimal? Beta { get; set; }
    }

    // O poziție din portofoliu, calculată în backend din baza de date + datele de piață
    public class HoldingSnapshotDto
    {
        public string Symbol { get; set; } = string.Empty;
        public string CompanyName { get; set; } = string.Empty;
        public string Sector { get; set; } = string.Empty;
        public decimal Shares { get; set; }
        public decimal? AvgBuyPrice { get; set; }      // null dacă nu știm prețul de cumpărare
        public decimal? CurrentPrice { get; set; }
        public decimal? Value { get; set; }            // Shares * CurrentPrice
        public decimal? Cost { get; set; }             // Shares * AvgBuyPrice
        public decimal? ProfitLoss { get; set; }
        public decimal? ProfitLossPct { get; set; }
        public decimal? WeightPct { get; set; }        // cât la sută din portofoliu
        public List<PurchaseLineDto> Purchases { get; set; } = new();
        public MarketDataDto? Market { get; set; }
    }

    public class PurchaseLineDto
    {
        public decimal Shares { get; set; }
        public decimal PricePerShare { get; set; }
        public string? Date { get; set; }
    }

    public class SectorAllocationDto
    {
        public string Sector { get; set; } = string.Empty;
        public decimal Value { get; set; }
        public decimal Pct { get; set; }
    }

    public class PortfolioSnapshotDto
    {
        public decimal TotalValue { get; set; }
        public decimal? TotalCost { get; set; }
        public decimal? TotalProfitLoss { get; set; }
        public decimal? TotalProfitLossPct { get; set; }
        public List<HoldingSnapshotDto> Holdings { get; set; } = new();
        public List<SectorAllocationDto> Sectors { get; set; } = new();
    }

    public class AiSourceDto
    {
        public string Title { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
    }

    // Răspunsul AI-ului: textul JSON cerut + sursele web folosite (dacă a căutat pe internet)
    public class AiAnalysisResult
    {
        public string Json { get; set; } = "{}";
        public List<AiSourceDto> Sources { get; set; } = new();
        public bool UsedWebSearch { get; set; }
        public string Model { get; set; } = string.Empty;
    }
}

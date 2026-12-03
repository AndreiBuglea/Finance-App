using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using api.Dtos.Ai;
using api.Extensions;
using api.Interfaces;
using api.Models;
using api.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace api.Controllers
{
    // ---------------------------------------------------------------------------
    // Analistul AI pentru întregul portofoliu.
    // 1. Ia din baza de date acțiunile utilizatorului și istoricul cumpărărilor
    //    (de aici rezultă prețul mediu de cumpărare, costul și profitul).
    // 2. Combină cu datele de piață trimise de frontend (preț curent, variații,
    //    maxim/minim 52 săpt., medii mobile, sector).
    // 3. Trimite totul modelului AI (Gemini), care caută știri recente pe Google
    //    pentru sentiment și răspunde în JSON: recomandări CUMPĂRĂ/PĂSTREAZĂ/VINDE,
    //    alocare pe sectoare, plan pentru buget, riscuri, sfaturi.
    // ---------------------------------------------------------------------------
    [Route("api/ai")]
    [ApiController]
    [Authorize]
    public class AiController : ControllerBase
    {
        private readonly UserManager<AppUser> _userManager;
        private readonly IPortfolioRepository _portfolioRepo;
        private readonly IPurchaseRepository _purchaseRepo;
        private readonly IAiService _ai;

        public AiController(UserManager<AppUser> userManager, IPortfolioRepository portfolioRepo,
            IPurchaseRepository purchaseRepo, IAiService ai)
        {
            _userManager = userManager;
            _portfolioRepo = portfolioRepo;
            _purchaseRepo = purchaseRepo;
            _ai = ai;
        }

        [HttpPost("portfolio-analysis")]
        public async Task<IActionResult> AnalyzePortfolio([FromBody] PortfolioAnalysisRequestDto request)
        {
            var appUser = await _userManager.FindByNameAsync(User.GetUsername());
            if (appUser == null) return Unauthorized();

            var snapshot = await BuildSnapshotAsync(appUser, request);
            if (snapshot.Holdings.Count == 0)
                return BadRequest("Portofoliul tău este gol. Adaugă acțiuni înainte de analiză.");

            if (!_ai.IsConfigured)
                return StatusCode(503, "Analistul AI nu este configurat: lipsește cheia Gemini (Gemini:ApiKey) din appsettings.json.");

            AiAnalysisResult result;
            try
            {
                result = await _ai.GenerateJsonAsync(SystemPrompt, BuildUserPrompt(snapshot, request.Budget), useWebSearch: true);
            }
            catch (AiServiceException ex)
            {
                return StatusCode(ex.StatusCode, ex.Message);
            }

            return Ok(new
            {
                generatedAt = DateTime.UtcNow,
                model = result.Model,
                usedWebSearch = result.UsedWebSearch,
                budget = request.Budget,
                portfolio = snapshot,
                analysis = JObject.Parse(result.Json),
                sources = result.Sources
            });
        }

        // ------------------------------------------------------------------ date

        private async Task<PortfolioSnapshotDto> BuildSnapshotAsync(AppUser appUser, PortfolioAnalysisRequestDto request)
        {
            var stocks = await _portfolioRepo.GetUserPortfolio(appUser);
            var purchases = await _purchaseRepo.GetForUserAsync(appUser.Id);
            var market = request.Market
                .Where(m => !string.IsNullOrWhiteSpace(m.Symbol))
                .GroupBy(m => m.Symbol.ToUpperInvariant())
                .ToDictionary(g => g.Key, g => g.First());

            var holdings = new List<HoldingSnapshotDto>();
            foreach (var stock in stocks)
            {
                market.TryGetValue(stock.Symbom.ToUpperInvariant(), out var m);
                var own = purchases.Where(p => p.StockId == stock.ID).ToList();

                // prețul mediu de cumpărare = Σ(acțiuni × preț) / Σ acțiuni
                var boughtShares = own.Sum(p => p.Shares);
                decimal? avg = boughtShares > 0 ? own.Sum(p => p.Shares * p.PricePerShare) / boughtShares : null;

                var price = m?.Price;
                var h = new HoldingSnapshotDto
                {
                    Symbol = stock.Symbom,
                    CompanyName = m?.CompanyName ?? stock.CompanyName,
                    Sector = !string.IsNullOrWhiteSpace(m?.Sector) ? m!.Sector! : "Necunoscut",
                    Shares = stock.Shares,
                    AvgBuyPrice = avg.HasValue ? Math.Round(avg.Value, 4) : null,
                    CurrentPrice = price,
                    Value = price.HasValue ? Math.Round(stock.Shares * price.Value, 2) : null,
                    Cost = avg.HasValue ? Math.Round(stock.Shares * avg.Value, 2) : null,
                    Market = m,
                    Purchases = own.Select(p => new PurchaseLineDto
                    {
                        Shares = p.Shares,
                        PricePerShare = p.PricePerShare,
                        Date = p.PurchasedAt?.ToString("yyyy-MM-dd")
                    }).ToList()
                };
                if (h.Value.HasValue && h.Cost.HasValue && h.Cost > 0)
                {
                    h.ProfitLoss = Math.Round(h.Value.Value - h.Cost.Value, 2);
                    h.ProfitLossPct = Math.Round(h.ProfitLoss.Value / h.Cost.Value * 100, 2);
                }
                holdings.Add(h);
            }

            var totalValue = holdings.Sum(h => h.Value ?? 0);
            foreach (var h in holdings)
                h.WeightPct = totalValue > 0 && h.Value.HasValue ? Math.Round(h.Value.Value / totalValue * 100, 2) : null;

            var withCost = holdings.Where(h => h.Cost.HasValue && h.Value.HasValue).ToList();
            decimal? totalCost = withCost.Count > 0 ? withCost.Sum(h => h.Cost!.Value) : null;
            decimal? totalPl = withCost.Count > 0 ? withCost.Sum(h => h.Value!.Value - h.Cost!.Value) : null;

            return new PortfolioSnapshotDto
            {
                TotalValue = Math.Round(totalValue, 2),
                TotalCost = totalCost.HasValue ? Math.Round(totalCost.Value, 2) : null,
                TotalProfitLoss = totalPl.HasValue ? Math.Round(totalPl.Value, 2) : null,
                TotalProfitLossPct = totalCost > 0 ? Math.Round(totalPl!.Value / totalCost.Value * 100, 2) : null,
                Holdings = holdings,
                Sectors = holdings
                    .Where(h => h.Value.HasValue && h.Value > 0)
                    .GroupBy(h => h.Sector)
                    .Select(g => new SectorAllocationDto
                    {
                        Sector = g.Key,
                        Value = Math.Round(g.Sum(h => h.Value!.Value), 2),
                        Pct = totalValue > 0 ? Math.Round(g.Sum(h => h.Value!.Value) / totalValue * 100, 2) : 0
                    })
                    .OrderByDescending(s => s.Value)
                    .ToList()
            };
        }

        // ---------------------------------------------------------------- prompt

        private const string SystemPrompt = @"Ești un analist financiar senior care evaluează portofoliul de acțiuni al unui investitor individual.
Scrie TOT textul în limba română, clar și concret, fără jargon inutil.

Pași:
1. Folosește căutarea Google pentru știri și evenimente RECENTE (ultimele săptămâni) despre fiecare companie și despre piața în general
   (dobânzi, inflație, sentimentul pe sectoare). Bazează sentimentul pe aceste știri și pe datele de preț primite.
2. Analizează fiecare poziție: preț curent vs. prețul mediu de cumpărare al investitorului, profit/pierdere, momentum (variații 1z/1l/3l/1a),
   poziția față de maximul și minimul pe 52 de săptămâni, mediile mobile MA50/MA200, beta, ponderea în portofoliu.
3. Dă pentru fiecare acțiune o recomandare: BUY (cumpără mai mult), HOLD (păstrează) sau SELL (vinde / reduce).
   Acțiunile cu 0 acțiuni deținute sunt doar urmărite: spune dacă merită cumpărate (BUY) sau nu (HOLD).
4. Evaluează diversificarea pe sectoare și propune o alocare țintă (procente care însumează 100), inclusiv sectoare noi dacă e cazul.
5. Dacă există un buget nou, împarte-l concret (sume în USD care însumează bugetul) pe acțiuni existente sau pe sectoare/ETF-uri noi.

Răspunde DOAR cu un obiect JSON valid (fără text înainte sau după, fără ```), exact cu această structură:
{
  ""summary"": ""3-5 propoziții despre starea portofoliului"",
  ""portfolioScore"": 0-100,
  ""riskLevel"": ""scăzut"" | ""mediu"" | ""ridicat"",
  ""marketSentiment"": { ""label"": ""pozitiv"" | ""neutru"" | ""negativ"", ""score"": -100..100, ""explanation"": ""2-3 propoziții despre piață acum"" },
  ""stocks"": [
    { ""symbol"": ""AAPL"", ""action"": ""BUY"" | ""HOLD"" | ""SELL"", ""confidence"": 0-100, ""sentiment"": ""pozitiv"" | ""neutru"" | ""negativ"",
      ""reason"": ""2-4 propoziții, cu referire la prețul de cumpărare și la știri"", ""targetPrice"": număr sau null }
  ],
  ""sectorAllocation"": [ { ""sector"": ""Technology"", ""recommendedPct"": număr, ""comment"": ""o propoziție"" } ],
  ""budgetPlan"": [ { ""target"": ""simbol sau sector/ETF"", ""amount"": număr, ""reason"": ""o propoziție"" } ],
  ""tips"": [ ""sfat concret"" ],
  ""risks"": [ ""risc concret"" ]
}

Reguli:
- ""stocks"" conține EXACT simbolurile din portofoliu, o singură dată fiecare.
- La ""sector"" folosește denumirile în engleză din datele primite (ex. Technology, Healthcare, Financial Services), ca să poată fi comparate.
- Dacă nu există buget nou, ""budgetPlan"" este [].
- 3-6 elemente în ""tips"" și 2-5 în ""risks"".
- Fii echilibrat și onest; nu promite câștiguri. Aceasta nu este consultanță financiară autorizată.";

        private static string BuildUserPrompt(PortfolioSnapshotDto s, decimal? budget)
        {
            var ci = CultureInfo.InvariantCulture;
            string N(decimal? v, string fmt = "0.##") => v.HasValue ? v.Value.ToString(fmt, ci) : "necunoscut";
            string USD(decimal? v) => v.HasValue ? "$" + N(v) : "necunoscut";
            string PCT(decimal? v) => v.HasValue ? N(v) + "%" : "necunoscut";

            var sb = new StringBuilder();
            sb.AppendLine($"Data de azi: {DateTime.UtcNow:yyyy-MM-dd}");
            sb.AppendLine($"Valoarea totală a portofoliului: {USD(s.TotalValue)}");
            if (s.TotalCost.HasValue)
                sb.AppendLine($"Cost total (pentru pozițiile cu preț de cumpărare cunoscut): {USD(s.TotalCost)}, profit/pierdere: {USD(s.TotalProfitLoss)} ({PCT(s.TotalProfitLossPct)})");
            sb.AppendLine(budget is > 0 ? $"Buget nou de investit: {USD(budget)}" : "Buget nou de investit: niciunul");
            sb.AppendLine();
            sb.AppendLine("Alocare actuală pe sectoare:");
            foreach (var sec in s.Sectors)
                sb.AppendLine($"- {sec.Sector}: {PCT(sec.Pct)} ({USD(sec.Value)})");
            sb.AppendLine();
            sb.AppendLine("Poziții:");
            foreach (var h in s.Holdings)
            {
                var m = h.Market;
                sb.AppendLine($"## {h.Symbol} — {h.CompanyName} | sector: {h.Sector}{(m?.Industry != null ? $", industrie: {m.Industry}" : "")}");
                sb.AppendLine($"- acțiuni deținute: {N(h.Shares, "0.####")}{(h.Shares == 0 ? " (doar urmărită)" : "")}; pondere: {N(h.WeightPct)}%");
                sb.AppendLine($"- preț curent: {USD(h.CurrentPrice)}; preț mediu de cumpărare: {USD(h.AvgBuyPrice)}");
                if (h.ProfitLoss.HasValue)
                    sb.AppendLine($"- profit/pierdere: {USD(h.ProfitLoss)} ({PCT(h.ProfitLossPct)})");
                if (h.Purchases.Count > 0)
                    sb.AppendLine("- cumpărări: " + string.Join("; ", h.Purchases.Select(p =>
                        $"{N(p.Shares, "0.####")} acț. la {USD(p.PricePerShare)}{(p.Date != null ? $" pe {p.Date}" : "")}")));
                if (m != null)
                {
                    sb.AppendLine($"- variații: 1 zi {PCT(m.Change1dPct)}, 1 lună {PCT(m.Change1mPct)}, 3 luni {PCT(m.Change3mPct)}, 1 an {PCT(m.Change1yPct)}");
                    sb.AppendLine($"- 52 săpt.: maxim {USD(m.High52w)}, minim {USD(m.Low52w)}; MA50 {USD(m.Ma50)}, MA200 {USD(m.Ma200)}; beta {N(m.Beta)}");
                }
            }
            return sb.ToString();
        }
    }
}

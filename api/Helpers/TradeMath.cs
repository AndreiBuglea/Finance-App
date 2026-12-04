using System.Collections.Generic;
using System.Linq;
using api.Models;

namespace api.Helpers
{
    // Calcule pe istoricul de tranzacții (cumpărări + vânzări) ale unei acțiuni
    public static class TradeMath
    {
        // Prețul mediu de cumpărare al acțiunilor încă deținute (metoda costului mediu):
        // - cumpărarea adaugă acțiuni și cost;
        // - vânzarea scoate acțiuni la prețul mediu (media nu se schimbă);
        // - dacă ajungi la 0 acțiuni, următoarea cumpărare pornește o medie nouă.
        // Returnează și câte acțiuni acoperă istoricul (netShares).
        public static (decimal netShares, decimal? avgPrice) AverageCost(IEnumerable<PortfolioPurchase> trades)
        {
            decimal shares = 0, cost = 0;
            // null = completat manual (acțiuni vechi), deci le punem primele
            foreach (var t in trades.OrderBy(t => t.PurchasedAt.HasValue).ThenBy(t => t.PurchasedAt).ThenBy(t => t.Id))
            {
                if (t.Type == TradeTypes.Sell)
                {
                    if (shares <= 0) continue;
                    var sold = t.Shares > shares ? shares : t.Shares;
                    cost -= cost / shares * sold;
                    shares -= sold;
                    if (shares <= 0.0001m) { shares = 0; cost = 0; }
                }
                else
                {
                    shares += t.Shares;
                    cost += t.Shares * t.PricePerShare;
                }
            }
            return (shares, shares > 0 ? cost / shares : null);
        }
    }
}

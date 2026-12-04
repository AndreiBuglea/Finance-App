using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    // O tranzacție (cumpărare sau vânzare): câte acțiuni, la ce preț și când.
    // Din cumpărări calculăm prețul mediu de achiziție; vânzările apar în istoric.
    // (Tabela se numește PortfolioPurchases; „Transactions” există deja în baza
    // comună, creată de proiectul de backup.)
    [Table("PortfolioPurchases")]
    public class PortfolioPurchase
    {
        public int Id { get; set; }

        public string AppUserId { get; set; } = string.Empty;
        public AppUser AppUser { get; set; } = null!;

        public int StockId { get; set; }
        public Stock Stock { get; set; } = null!;

        [Column(TypeName = "decimal(18,4)")]
        public decimal Shares { get; set; }

        [Column(TypeName = "decimal(18,4)")]
        public decimal PricePerShare { get; set; }

        // null = acțiuni cumpărate înainte să existe istoricul; prețul a fost completat manual
        public DateTime? PurchasedAt { get; set; }

        // "BUY" = cumpărare, "SELL" = vânzare. Rândurile vechi sunt toate cumpărări.
        [Column(TypeName = "nvarchar(4)")]
        public string Type { get; set; } = TradeTypes.Buy;
    }

    public static class TradeTypes
    {
        public const string Buy = "BUY";
        public const string Sell = "SELL";
    }
}

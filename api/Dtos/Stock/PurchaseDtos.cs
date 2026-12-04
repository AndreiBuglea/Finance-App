using System;
using System.ComponentModel.DataAnnotations;

namespace api.Dtos.Stock
{
    // O cumpărare, așa cum o vede frontend-ul
    public class PurchaseDto
    {
        public int Id { get; set; }
        public string Symbol { get; set; } = string.Empty;
        public decimal Shares { get; set; }
        public decimal PricePerShare { get; set; }
        public DateTime? PurchasedAt { get; set; }
        public string Type { get; set; } = "BUY"; // BUY sau SELL
    }

    // Vânzarea unor acțiuni (se salvează în istoric cu prețul de vânzare)
    public class SellDto
    {
        [Required]
        public string Symbol { get; set; } = string.Empty;

        [Range(0.0001, 1_000_000_000, ErrorMessage = "Numărul de acțiuni trebuie să fie pozitiv")]
        public decimal Shares { get; set; }

        [Range(0.0001, 10_000_000, ErrorMessage = "Prețul trebuie să fie pozitiv")]
        public decimal Price { get; set; }
    }

    // Completarea manuală a prețului pentru acțiuni cumpărate înainte de istoric
    public class ManualPurchaseDto
    {
        [Required]
        public string Symbol { get; set; } = string.Empty;

        [Range(0.0001, 1_000_000_000, ErrorMessage = "Numărul de acțiuni trebuie să fie pozitiv")]
        public decimal Shares { get; set; }

        [Range(0.0001, 10_000_000, ErrorMessage = "Prețul trebuie să fie pozitiv")]
        public decimal PricePerShare { get; set; }
    }
}

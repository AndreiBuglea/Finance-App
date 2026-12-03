using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.Stock
{
    public class PortfolioPostDto
    {
        public string symbol { get; set; } = string.Empty;
        public decimal shares { get; set; }

        // Prețul pe acțiune la momentul cumpărării. Dacă e > 0, cumpărarea se salvează în istoric.
        public decimal? price { get; set; }
    }
}

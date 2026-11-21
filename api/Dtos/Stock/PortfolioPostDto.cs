using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.Stock
{
    public class PortfolioPostDto
    {
        public string symbol { get; set; } = string.Empty;
        public decimal shares { get; set; } // <-- NOU

    }
}
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Interfaces;
using api.Models;
using Microsoft.EntityFrameworkCore;

namespace api.Repository
{
    public class PurchaseRepository : IPurchaseRepository
    {
        private readonly ApplicationDBContext _context;

        public PurchaseRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<PortfolioPurchase> AddAsync(PortfolioPurchase purchase)
        {
            await _context.PortfolioPurchases.AddAsync(purchase);
            await _context.SaveChangesAsync();
            return purchase;
        }

        // Cumpărările utilizatorului, cu acțiunea inclusă (avem nevoie de simbol)
        public async Task<List<PortfolioPurchase>> GetForUserAsync(string appUserId)
        {
            return await _context.PortfolioPurchases
                .Include(p => p.Stock)
                .Where(p => p.AppUserId == appUserId)
                .OrderBy(p => p.PurchasedAt)
                .ToListAsync();
        }

        // La vânzarea completă a unei acțiuni ștergem și istoricul ei de cumpărări
        public async Task DeleteForStockAsync(string appUserId, int stockId)
        {
            var items = await _context.PortfolioPurchases
                .Where(p => p.AppUserId == appUserId && p.StockId == stockId)
                .ToListAsync();
            if (items.Count == 0) return;
            _context.PortfolioPurchases.RemoveRange(items);
            await _context.SaveChangesAsync();
        }
    }
}

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Helpers;
using api.Interfaces;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Repository
{
    public class PortfolioRepository : IPortfolioRepository
    {
        private readonly ApplicationDBContext _context;
        public PortfolioRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<Portfolio> CreateAsync(Portfolio portfolio)
        {
            await _context.Portfolios.AddAsync(portfolio);
            await _context.SaveChangesAsync();
            return portfolio;
        }

        public async Task<Portfolio> DeleteAsync(AppUser appUser, string symbol)
        {
            var portfolioModel = await _context.Portfolios.FirstOrDefaultAsync(x => x.AppUserId == appUser.Id && x.Stock.Symbom.ToLower() == symbol.ToLower());

            if (portfolioModel == null) return null;


            
            

             _context.Portfolios.Remove(portfolioModel);
                await _context.SaveChangesAsync();
                return portfolioModel;

            
        }

        public async Task<List<Stock>> GetUserPortfolio(AppUser user)
        {
            return await _context.Portfolios.Where(x => x.AppUserId == user.Id)
                  .Select(x => new Stock
                  {
                      ID = x.StockId,
                      Symbom = x.Stock.Symbom,
                      CompanyName = x.Stock.CompanyName,
                      Purchase = x.Stock.Purchase,
                      LastDiv = x.Stock.LastDiv,
                      Industry = x.Stock.Industry,
                      MarketCap = x.Stock.MarketCap,
                      Shares=x.Shares,
                      
                  }
                  ).ToListAsync();
        }

        public async Task<Portfolio?> UpdateSharesAsync(AppUser appUser, string symbol, decimal newShares)
        {
            var portfolio = await _context.Portfolios
            .FirstOrDefaultAsync(p=>p.AppUserId==appUser.Id && p.Stock.Symbom.ToLower()==symbol.ToLower());

            if (portfolio == null) return null;

            portfolio.Shares = newShares;
            await _context.SaveChangesAsync();
            return portfolio;
        }
    }
}
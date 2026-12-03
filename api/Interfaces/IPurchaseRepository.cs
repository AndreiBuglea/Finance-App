using System.Collections.Generic;
using System.Threading.Tasks;
using api.Models;

namespace api.Interfaces
{
    public interface IPurchaseRepository
    {
        Task<PortfolioPurchase> AddAsync(PortfolioPurchase purchase);
        Task<List<PortfolioPurchase>> GetForUserAsync(string appUserId);
        Task DeleteForStockAsync(string appUserId, int stockId);
    }
}

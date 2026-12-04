using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Stock;
using api.Extensions;
using api.Helpers;
using api.Interfaces;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace api.Controllers
{
    [Route("api/portfolio")]
    [ApiController]
    public class PortfolioController : ControllerBase
    {
        private readonly UserManager<AppUser> _userManager;
        private readonly IStockRepository _stockRepo;
        private readonly IPortfolioRepository _portfolioRepo;
        private readonly IFMPService _fmpService;
        private readonly IPurchaseRepository _purchaseRepo;

        public PortfolioController(UserManager<AppUser> userManager,
        IStockRepository stockRepo, IPortfolioRepository portfolioRepo,
        IFMPService fmpService, IPurchaseRepository purchaseRepo)
        {
            _userManager = userManager;
            _stockRepo = stockRepo;
            _portfolioRepo = portfolioRepo;
            _fmpService = fmpService;
            _purchaseRepo = purchaseRepo;
        }

        // Salvează cumpărarea în istoric (doar dacă știm prețul și s-au cumpărat acțiuni)
        private async Task RecordPurchaseAsync(AppUser appUser, int stockId, decimal shares, decimal? price)
        {
            if (shares <= 0 || price == null || price <= 0) return;
            await _purchaseRepo.AddAsync(new PortfolioPurchase
            {
                AppUserId = appUser.Id,
                StockId = stockId,
                Shares = shares,
                PricePerShare = price.Value,
                PurchasedAt = DateTime.UtcNow
            });
        }

        // Istoricul cumpărărilor utilizatorului (data, nr. acțiuni, prețul fiecărei cumpărări)
        [HttpGet("purchases")]
        [Authorize]
        public async Task<IActionResult> GetPurchases()
        {
            var appUser = await _userManager.FindByNameAsync(User.GetUsername());
            var purchases = await _purchaseRepo.GetForUserAsync(appUser.Id);
            return Ok(purchases.Select(p => new PurchaseDto
            {
                Id = p.Id,
                Symbol = p.Stock.Symbom,
                Shares = p.Shares,
                PricePerShare = p.PricePerShare,
                PurchasedAt = p.PurchasedAt,
                Type = p.Type
            }));
        }

        // VÂNZARE: scade acțiunile din portofoliu și salvează vânzarea în istoric.
        // Dacă vinzi tot, acțiunea dispare din portofoliu, dar istoricul rămâne.
        [HttpPost("sell")]
        [Authorize]
        public async Task<IActionResult> Sell(SellDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var appUser = await _userManager.FindByNameAsync(User.GetUsername());
            var holding = (await _portfolioRepo.GetUserPortfolio(appUser))
                .FirstOrDefault(x => x.Symbom.ToLower() == dto.Symbol.ToLower());
            if (holding == null) return BadRequest("Acțiunea nu este în portofoliul tău");
            if (dto.Shares > holding.Shares + 0.0001m)
                return BadRequest("Nu poți vinde mai multe acțiuni decât deții");

            var sold = Math.Min(dto.Shares, holding.Shares);
            var remaining = Math.Round(holding.Shares - sold, 4);

            await _purchaseRepo.AddAsync(new PortfolioPurchase
            {
                AppUserId = appUser.Id,
                StockId = holding.ID,
                Shares = sold,
                PricePerShare = dto.Price,
                PurchasedAt = DateTime.UtcNow,
                Type = TradeTypes.Sell
            });

            if (remaining <= 0.0001m)
            {
                await _portfolioRepo.DeleteAsync(appUser, holding.Symbom);
                return Ok(new { shares = 0m });
            }

            await _portfolioRepo.UpdateSharesAsync(appUser, holding.Symbom, remaining);
            return Ok(new { shares = remaining });
        }

        // Prețul completat manual pentru acțiuni cumpărate înainte să existe istoricul
        [HttpPost("purchases")]
        [Authorize]
        public async Task<IActionResult> AddManualPurchase(ManualPurchaseDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var appUser = await _userManager.FindByNameAsync(User.GetUsername());
            var stock = await _stockRepo.GetBySymbolAsync(dto.Symbol);
            var holding = (await _portfolioRepo.GetUserPortfolio(appUser))
                .FirstOrDefault(x => x.Symbom.ToLower() == dto.Symbol.ToLower());
            if (stock == null || holding == null) return BadRequest("Acțiunea nu este în portofoliul tău");

            // câte acțiuni acoperă deja istoricul (cumpărări minus vânzări)
            var recorded = TradeMath.AverageCost((await _purchaseRepo.GetForUserAsync(appUser.Id))
                .Where(p => p.StockId == stock.ID)).netShares;
            if (recorded + dto.Shares > holding.Shares + 0.0001m)
                return BadRequest("Nu poți adăuga mai multe acțiuni decât deții");

            var purchase = await _purchaseRepo.AddAsync(new PortfolioPurchase
            {
                AppUserId = appUser.Id,
                StockId = stock.ID,
                Shares = dto.Shares,
                PricePerShare = dto.PricePerShare,
                PurchasedAt = null
            });
            return Ok(new PurchaseDto
            {
                Id = purchase.Id,
                Symbol = stock.Symbom,
                Shares = purchase.Shares,
                PricePerShare = purchase.PricePerShare,
                PurchasedAt = null,
                Type = purchase.Type
            });
        }



        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetUserPortfolio()
        {
            var user = User.GetUsername();//nu are avait ca nu cauta in db, cauta in claims, User de tipul ClaimsPrincipal
            var appUser = await _userManager.FindByNameAsync(user);
            var userPortfolio = await _portfolioRepo.GetUserPortfolio(appUser);
            return Ok(userPortfolio);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> CreateUserPortfolio(PortfolioPostDto portfolioPostDto)
        {
    var user = User.GetUsername();
    var appUser = await _userManager.FindByNameAsync(user);
    var stock = await _stockRepo.GetBySymbolAsync(portfolioPostDto.symbol);

    if (stock == null)
    {
        stock = await _fmpService.FindStockBySymbolAsync(portfolioPostDto.symbol);
        if (stock == null)
        {
            return BadRequest("Acțiunea nu există");
        }
        else
        {
            await _stockRepo.CreateAsync(stock);
        }
    }

    var userPortfolio = await _portfolioRepo.GetUserPortfolio(appUser);
    var existingStock = userPortfolio.FirstOrDefault(x => x.Symbom.ToLower() == portfolioPostDto.symbol.ToLower());

    // Dacă firma EXISTĂ deja în portofoliu -> ADUNĂM noile shares la cele vechi!
    if (existingStock != null)
    {
        var updatedShares = existingStock.Shares + portfolioPostDto.shares;
        await _portfolioRepo.UpdateSharesAsync(appUser, portfolioPostDto.symbol, updatedShares);
        await RecordPurchaseAsync(appUser, stock.ID, portfolioPostDto.shares, portfolioPostDto.price);
        return Ok(new { shares = updatedShares });
    }

    // Dacă NU există -> o creăm cu numărul de shares cumpărate
    var portfolioModel = new Portfolio
    {
        AppUserId = appUser.Id,
        StockId = stock.ID,
        Shares = portfolioPostDto.shares
    };

    await _portfolioRepo.CreateAsync(portfolioModel);
    await RecordPurchaseAsync(appUser, stock.ID, portfolioPostDto.shares, portfolioPostDto.price);
    return Created();
}

[HttpPut]
[Authorize]
public async Task<IActionResult> UpdatePortfolioShares(PortfolioPostDto portfolioPostDto)
{
    var userName = User.GetUsername();
    var appUser = await _userManager.FindByNameAsync(userName);

    var updated = await _portfolioRepo.UpdateSharesAsync(appUser, portfolioPostDto.symbol, portfolioPostDto.shares);
    if (updated == null) return BadRequest("Acțiunea nu este în portofoliul tău");

    return Ok(new { shares = updated.Shares });
}






        [HttpDelete]
        [Authorize]
        public async Task<IActionResult> DeletePortfolio(string symbol)
        {
            var userName = User.GetUsername();
            var appUser = await _userManager.FindByNameAsync(userName);
            var userPortfolio = await _portfolioRepo.GetUserPortfolio(appUser);

            var filteredStock = userPortfolio.Where(x => x.Symbom.ToLower() == symbol.ToLower()).ToList();

            if (filteredStock.Count() == 1)
            {
                await _portfolioRepo.DeleteAsync(appUser, symbol);
                // ștergerea din portofoliu (butonul coș) șterge și istoricul tranzacțiilor acelei acțiuni
                await _purchaseRepo.DeleteForStockAsync(appUser.Id, filteredStock[0].ID);

            }
            else
            {
                return BadRequest("Acțiunea nu este în portofoliul tău");
            }
            return Ok();

        }

        
    }
}
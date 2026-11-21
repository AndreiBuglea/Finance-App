using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Stock;
using api.Extensions;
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
        
        public PortfolioController(UserManager<AppUser> userManager,
        IStockRepository stockRepo, IPortfolioRepository portfolioRepo,
        IFMPService fmpService)
        {
            _userManager = userManager;
            _stockRepo = stockRepo;
            _portfolioRepo = portfolioRepo;
            _fmpService = fmpService;
          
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
            return BadRequest("Stock does not exists");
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
    return Created();
}

[HttpPut]
[Authorize]
public async Task<IActionResult> UpdatePortfolioShares(PortfolioPostDto portfolioPostDto)
{
    var userName = User.GetUsername();
    var appUser = await _userManager.FindByNameAsync(userName);

    var updated = await _portfolioRepo.UpdateSharesAsync(appUser, portfolioPostDto.symbol, portfolioPostDto.shares);
    if (updated == null) return BadRequest("Stock not in your portfolio");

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

            }
            else
            {
                return BadRequest("Stock not in your portfolio");
            }
            return Ok();

        }

        
    }
}
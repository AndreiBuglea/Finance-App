import React, { SyntheticEvent } from 'react'
import { FiBriefcase } from 'react-icons/fi';
import CardPortfolio from '../CardPortfolio/CardPortfolio';
import { PortfolioGet, Purchase } from '../../../Models/Portfolio';

interface Props {
  portfolioValues: PortfolioGet[];
  onPortfolioDelete: (e: SyntheticEvent) => void;
  purchases: Purchase[];
  prices: Record<string, number>;
  onPurchasesChanged: () => void;
}

const ListPortfolio = ({ portfolioValues, onPortfolioDelete, purchases, prices, onPurchasesChanged }: Props) => {
  return (
    <section id="portfolio">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Portofoliul meu</h2>
          <p className="text-sm text-muted-foreground">
            {portfolioValues.length
              ? `${portfolioValues.length} ${portfolioValues.length === 1 ? "companie" : "companii"}`
              : "Cumpără acțiuni din pagina unei companii."}
          </p>
        </div>
      </div>

      {portfolioValues.length > 0 ? (
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portfolioValues.map((portfolioValue, index) => {
            const symbol = portfolioValue.symbom.toUpperCase();
            return (
              <CardPortfolio
                key={index}
                portfolioValue={portfolioValue}
                onPortfolioDelete={onPortfolioDelete}
                purchases={purchases.filter((p) => p.symbol.toUpperCase() === symbol)}
                currentPrice={prices[symbol]}
                onPurchasesChanged={onPurchasesChanged}
              />
            );
          })}
        </div>
      ) : (
        <div className="panel flex flex-col items-center border-dashed px-6 py-12 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface2 text-muted-foreground">
            <FiBriefcase className="h-5 w-5" />
          </span>
          <p className="mt-4 font-semibold">Portofoliul tău este gol.</p>
          <p className="mt-1 text-sm text-muted-foreground">Caută o companie mai sus și cumpără primele acțiuni.</p>
        </div>
      )}
    </section>
  )
}

export default ListPortfolio;

import React, { useEffect, useState } from 'react';
import { CompanyKeyMetrics } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getKeyMetrics, getCompanyProfile } from '../../api';
import {
  portfolioAddAPI,
  portfolioDeleteAPI,
  portfolioGetAPI,
  portfolioUpdateAPI,
} from '../../Services/PortfolioService';
import { PortfolioGet } from '../../Models/Portfolio';
import { useAuth } from '../../Context/useAuth';
import RatioList from '../RatioList.tsx/RatioList';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber, formatLargeNonMonetaryNumber, formatRatio } from '../../Helpers/NumberFormatting';
import StockComment from '../StockComment/StockComment';
import { toast } from 'react-toastify';

type Props = {};

const tableConfig = [
  {
    label: "Market Cap",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.marketCap),
    subTitle: "Total value of all a company's shares of stock",
  },
  {
    label: "Enterprise Value",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.enterpriseValueTTM),
    subTitle:
      "Measure of a company's total value, often used as a more comprehensive alternative to equity market capitalization",
  },
  {
    label: "Current Ratio",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.currentRatioTTM),
    subTitle:
      "Measures the company's ability to pay short-term debt obligations",
  },
  {
    label: "Return On Equity",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnEquityTTM),
    subTitle:
      "Return on equity is the measure of a company's net income divided by its shareholder's equity",
  },
  {
    label: "Return On Assets",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnAssetsTTM),
    subTitle:
      "Return on assets is the measure of how effectively a company is using its assets",
  },
  {
    label: "Return On Invested Capital",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnInvestedCapitalTTM),
    subTitle: "Shows how well a company is using its capital to generate returns",
  },
  {
    label: "Free Cash Flow Yield",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.freeCashFlowYieldTTM),
    subTitle:
      "Shows how much free cash flow a company generates relative to its market cap",
  },
  {
    label: "Graham Number",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.grahamNumberTTM),
    subTitle:
      "Upper bound of the price range that a defensive investor should pay for a stock",
  },
  {
    label: "EV / Sales",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.evToSalesTTM),
    subTitle: "Compares a company's enterprise value to its annual sales",
  },
  {
    label: "EV / EBITDA",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.evToEBITDATTM),
    subTitle: "Compares a company's enterprise value to its EBITDA",
  },
];

const CompanyProfile = (props: Props) => {
  const ticker = useOutletContext<string>();
  const { token } = useAuth();
  const [companyData, setCompanyData] = useState<CompanyKeyMetrics>();

  const [stockPrice, setStockPrice] = useState<number | null>(null);
  const [investAmount, setInvestAmount] = useState<string>("");
  const [sellSharesAmount, setSellSharesAmount] = useState<string>("");
  const [ownedShares, setOwnedShares] = useState<number>(0);

  // 1. Încarcă datele companiei și prețul acțiunii
  useEffect(() => {
    const getCompanyKeyMetrics = async () => {
      const value = await getKeyMetrics(ticker);
      setCompanyData(value?.data[0]);
    };

    const fetchStockPrice = async () => {
      const profile = await getCompanyProfile(ticker);
      if (profile?.data?.[0]?.price) {
        setStockPrice(profile.data[0].price);
      }
    };

    getCompanyKeyMetrics();
    fetchStockPrice();
  }, [ticker]);

  // 2. Încarcă shares-urile din backend imediat ce token-ul JWT este disponibil (rezistă la refresh!)
  useEffect(() => {
    const fetchExistingShares = async () => {
      if (!token || !ticker) return;
      const res = await portfolioGetAPI();
      if (res?.data) {
        const found = res.data.find(
          (item: PortfolioGet) => item.symbom.toLowerCase() === ticker.toLowerCase()
        );
        setOwnedShares(found ? Number(found.shares) : 0);
      }
    };

    fetchExistingShares();
  }, [ticker, token]);

  // CUMPĂRARE ACȚIUNI
  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(investAmount);

    if (isNaN(amount) || amount <= 0) {
      toast.warning("Introdu o sumă validă mai mare decât 0!");
      return;
    }
    if (!stockPrice || stockPrice <= 0) {
      toast.error("Prețul acțiunii nu este disponibil momentan.");
      return;
    }

    const boughtShares = Number((amount / stockPrice).toFixed(4));
    const res = await portfolioAddAPI(ticker, boughtShares);

    if (res) {
      setOwnedShares((prev) => Number((prev + boughtShares).toFixed(4)));
      setInvestAmount("");
      toast.success(`Ai cumpărat ${boughtShares} acțiuni ${ticker}!`);
    }
  };

  // VÂNZARE ACȚIUNI
  const handleSell = async (e: React.FormEvent) => {
    e.preventDefault();
    const sharesToSell = parseFloat(sellSharesAmount);

    if (ownedShares <= 0) {
      toast.warning("Nu deții acțiuni la această companie!");
      return;
    }
    if (isNaN(sharesToSell) || sharesToSell <= 0 || sharesToSell > ownedShares + 0.0001) {
      toast.warning(`Introdu o cantitate validă (maxim ${ownedShares.toFixed(4)} shares)!`);
      return;
    }

    const soldValue = stockPrice ? sharesToSell * stockPrice : 0;
    const remainingShares = Number((ownedShares - sharesToSell).toFixed(4));
    setSellSharesAmount("");

    if (remainingShares <= 0.0001) {
      const res = await portfolioDeleteAPI(ticker);
      if (res) {
        setOwnedShares(0);
        toast.success(`Ai vândut tot ($${soldValue.toFixed(2)}) și ${ticker} a fost eliminată din portofoliu!`);
      }
    } else {
      const res = await portfolioUpdateAPI(ticker, remainingShares);
      if (res) {
        setOwnedShares(remainingShares);
        toast.success(`Ai vândut ${sharesToSell} shares ($${soldValue.toFixed(2)}). Mai deții ${remainingShares} shares.`);
      }
    }
  };

  return (
    <>
      {companyData ? (
        <>
          {/* SECȚIUNE TRANZACȚIONARE (BUY & SELL) */}
          <div className="bg-white shadow rounded-lg p-6 m-4 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Tranzacționează {ticker}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Preț curent acțiune:{" "}
              <span className="font-bold text-gray-900">
                {stockPrice ? `$${stockPrice.toFixed(2)}` : "Se încarcă..."}
              </span>
            </p>

            {/* FORMULAR BUY */}
            <form onSubmit={handleBuy} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-4">
              <div className="relative w-full sm:w-64">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-semibold">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Sumă de investit (ex: 500)"
                  value={investAmount}
                  onChange={(e) => setInvestAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-28 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-md shadow transition duration-150"
              >
                Buy
              </button>
            </form>

            {/* FORMULAR SELL (SUB CEL DE BUY) */}
            <form onSubmit={handleSell} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <div className="relative w-full sm:w-64">
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  placeholder="Nr. shares de vândut"
                  value={sellSharesAmount}
                  onChange={(e) => setSellSharesAmount(e.target.value)}
                  className="w-full pl-3 pr-16 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                {ownedShares > 0 && (
                  <button
                    type="button"
                    onClick={() => setSellSharesAmount(ownedShares.toFixed(4))}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs font-bold text-red-600 hover:text-red-800"
                  >
                    MAX
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={ownedShares <= 0}
                className={`w-full sm:w-28 px-6 py-2 font-semibold rounded-md shadow transition duration-150 ${
                  ownedShares > 0
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Sell
              </button>
            </form>

            {/* AFIȘARE SHARES DEȚINUTE */}
            {ownedShares > 0 && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-md text-emerald-900">
                Deții în total:{" "}
                <span className="font-bold text-lg">
                  {ownedShares.toFixed(4)} shares
                </span>{" "}
                ({ticker}) — Valoare totală:{" "}
                <span className="font-semibold">
                  ${stockPrice ? (ownedShares * stockPrice).toFixed(2) : "0.00"}
                </span>
              </div>
            )}
          </div>

          <RatioList data={companyData} configs={tableConfig} />
          <StockComment stockSymbol={ticker} />
        </>
      ) : (
        <Spinner />
      )}
    </>
  );
};

export default CompanyProfile;
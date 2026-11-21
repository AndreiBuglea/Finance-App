import React, { SyntheticEvent, useState } from "react";
import { Link } from "react-router-dom";
import { PortfolioGet } from "../../../Models/Portfolio";
import DeletePortfolio from "../DeletePortfolio/DeletePortfolio";
import { analyzeStockAPI } from "../../../Services/AiService";
import { AnalyzeStockResponse } from "../../../Models/AiAnalysis";
import { toast } from "react-toastify";

interface Props {
  portfolioValue: PortfolioGet;
  onPortfolioDelete: (e: SyntheticEvent) => void;
}

const CardPortfolio = ({ portfolioValue, onPortfolioDelete }: Props) => {
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AnalyzeStockResponse | null>(null);

  const onAnalyze = async () => {
    setLoading(true);
    setAiResult(null);

    try {
      // TODO: înlocuiește cu preț real din API / din portfolioValue când le ai
      const res = await analyzeStockAPI({
        ticker: portfolioValue.symbom,
        currentPrice: 100, // placeholder
        buyPrice: 90,      // placeholder
        quantity: 1,       // placeholder
      });

      if (res?.data) {
        setAiResult(res.data);
      } else {
        toast.warning("Nu am primit analiză AI");
      }
    } catch {
      toast.error("Analiza AI a eșuat");
    } finally {
      setLoading(false);
    }
  };

  const actionColor =
    aiResult?.action === "BUY"
      ? "text-green-600"
      : aiResult?.action === "SELL"
      ? "text-red-600"
      : "text-yellow-600";

  return (
    <div className="flex flex-col w-full p-8 space-y-4 text-center rounded-lg shadow-lg md:w-1/3">
      <Link
        to={`/company/${portfolioValue.symbom}/company-profile`}
        className="pt-6 text-xl font-bold"
      >
        {portfolioValue.symbom}
      </Link>

      <DeletePortfolio
        onPortfolioDelete={onPortfolioDelete}
        portfolioValue={portfolioValue.symbom}
      />

      <button
        type="button"
        onClick={onAnalyze}
        disabled={loading}
        className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Analizez..." : "Analizează cu AI"}
      </button>

      {aiResult && (
        <div className="text-left text-sm border-t pt-3">
          <p className={`font-bold text-lg ${actionColor}`}>
            {aiResult.action}
          </p>
          <p className="text-gray-600">P/L: {aiResult.profitLossPercent}%</p>
          <p className="mt-1">{aiResult.reason}</p>
          <p className="mt-2 text-xs text-gray-400">
            Nu reprezintă sfat financiar.
          </p>
        </div>
      )}
    </div>
  );
};

export default CardPortfolio;
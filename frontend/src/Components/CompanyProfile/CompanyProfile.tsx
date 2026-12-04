import React, { useEffect, useState } from 'react';
import { CompanyKeyMetrics } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getKeyMetrics, getCompanyProfile } from '../../api';
import {
  portfolioAddAPI,
  portfolioGetAPI,
  portfolioSellAPI,
} from '../../Services/PortfolioService';
import { PortfolioGet } from '../../Models/Portfolio';
import { useAuth } from '../../Context/useAuth';
import RatioList from '../RatioList.tsx/RatioList';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber, formatLargeNonMonetaryNumber, formatRatio } from '../../Helpers/NumberFormatting';
import StockComment from '../StockComment/StockComment';
import { toast } from 'sonner';
import StockChart from '../StockChart/StockChart';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/Components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

type Props = {};

const tableConfig = [
  {
    label: "Capitalizare bursieră",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.marketCap),
    subTitle: "Valoarea totală a tuturor acțiunilor companiei",
  },
  {
    label: "Valoarea întreprinderii",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.enterpriseValueTTM),
    subTitle:
      "Valoarea totală a companiei, o alternativă mai completă la capitalizarea bursieră",
  },
  {
    label: "Lichiditate curentă",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.currentRatioTTM),
    subTitle:
      "Arată capacitatea companiei de a-și plăti datoriile pe termen scurt",
  },
  {
    label: "Rentabilitatea capitalurilor proprii (ROE)",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnEquityTTM),
    subTitle:
      "Profitul net împărțit la capitalurile proprii ale acționarilor",
  },
  {
    label: "Rentabilitatea activelor (ROA)",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnAssetsTTM),
    subTitle:
      "Arată cât de eficient își folosește compania activele",
  },
  {
    label: "Rentabilitatea capitalului investit (ROIC)",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.returnOnInvestedCapitalTTM),
    subTitle: "Arată cât de bine folosește compania capitalul pentru a genera profit",
  },
  {
    label: "Randamentul fluxului de numerar liber",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.freeCashFlowYieldTTM),
    subTitle:
      "Cât flux de numerar liber generează compania raportat la capitalizarea bursieră",
  },
  {
    label: "Numărul Graham",
    render: (company: CompanyKeyMetrics) =>
      formatLargeMonetaryNumber(company.grahamNumberTTM),
    subTitle:
      "Prețul maxim pe care un investitor prudent ar trebui să-l plătească pe o acțiune",
  },
  {
    label: "EV / Vânzări",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.evToSalesTTM),
    subTitle: "Compară valoarea întreprinderii cu vânzările anuale",
  },
  {
    label: "EV / EBITDA",
    render: (company: CompanyKeyMetrics) =>
      formatRatio(company.evToEBITDATTM),
    subTitle: "Compară valoarea întreprinderii cu EBITDA",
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
  const [mode, setMode] = useState<"buy" | "sell">("buy");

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
    // trimitem și prețul, ca cumpărarea să apară în istoric cu prețul ei
    const res = await portfolioAddAPI(ticker, boughtShares, stockPrice);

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
      toast.warning(`Introdu o cantitate validă (maxim ${ownedShares.toFixed(4)} acțiuni)!`);
      return;
    }

    if (!stockPrice || stockPrice <= 0) {
      toast.error("Prețul acțiunii nu este disponibil momentan.");
      return;
    }

    const soldValue = sharesToSell * stockPrice;
    setSellSharesAmount("");

    // backend-ul scade acțiunile și salvează vânzarea (cu prețul ei) în istoric
    const res = await portfolioSellAPI(ticker, Math.min(sharesToSell, ownedShares), stockPrice);
    if (res) {
      const remainingShares = Number(res.data.shares);
      setOwnedShares(remainingShares);
      toast.success(
        remainingShares <= 0
          ? `Ai vândut tot ($${soldValue.toFixed(2)}) și ${ticker} a fost eliminată din portofoliu!`
          : `Ai vândut ${sharesToSell} acțiuni ($${soldValue.toFixed(2)}). Mai deții ${remainingShares} acțiuni.`
      );
    }
  };

  const buyAmount = parseFloat(investAmount);
  const buyPreview = stockPrice && buyAmount > 0 ? buyAmount / stockPrice : 0;
  const sellShares = parseFloat(sellSharesAmount);
  const sellPreview = stockPrice && sellShares > 0 ? sellShares * stockPrice : 0;

  if (!companyData) return <Spinner />;

  return (
    <div className="space-y-6">
      {/* GRAFIC DE BURSĂ (stil iOS Stocks) */}
      <StockChart ticker={ticker} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* INDICATORI */}
        <RatioList title="Indicatori cheie" data={companyData} configs={tableConfig} />

        {/* SECȚIUNE TRANZACȚIONARE (shadcn/ui: Card, Tabs, Label, Input, Button) */}
        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Tranzacționează {ticker}</CardTitle>
            <CardDescription>Preț curent</CardDescription>
            <CardAction className="text-lg font-bold tabular-nums">
              {stockPrice ? `$${stockPrice.toFixed(2)}` : "..."}
            </CardAction>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={(v) => setMode(v as "buy" | "sell")}>
              <TabsList className="grid h-9 w-full grid-cols-2">
                <TabsTrigger value="buy" className="data-active:text-up">Cumpără</TabsTrigger>
                <TabsTrigger value="sell" className="data-active:text-down">Vinde</TabsTrigger>
              </TabsList>

              <TabsContent value="buy">
                <form onSubmit={handleBuy} className="mt-3 grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="invest">Sumă de investit</Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-semibold text-muted-foreground">$</span>
                      <Input
                        id="invest"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="500"
                        value={investAmount}
                        onChange={(e) => setInvestAmount(e.target.value)}
                        className="h-10 pl-7 text-base tabular-nums"
                      />
                    </div>
                    <div className="flex gap-2">
                      {[100, 500, 1000].map((v) => (
                        <Button key={v} type="button" variant="outline" size="xs" onClick={() => setInvestAmount(String(v))}>
                          ${v}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between rounded-lg bg-muted px-3 py-2.5 text-sm">
                    <span className="text-muted-foreground">Primești aproximativ</span>
                    <span className="font-semibold tabular-nums">{buyPreview.toFixed(4)} acțiuni</span>
                  </div>
                  <Button type="submit" size="lg" className="h-10 w-full bg-up text-white hover:bg-up/85">
                    Cumpără
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="sell">
                <form onSubmit={handleSell} className="mt-3 grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="sell">Număr de acțiuni</Label>
                    <div className="flex gap-2">
                      <Input
                        id="sell"
                        type="number"
                        step="0.0001"
                        min="0"
                        placeholder="Nr. de acțiuni de vândut"
                        value={sellSharesAmount}
                        onChange={(e) => setSellSharesAmount(e.target.value)}
                        className="h-10 text-base tabular-nums"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10"
                        disabled={ownedShares <= 0}
                        onClick={() => setSellSharesAmount(ownedShares.toFixed(4))}
                      >
                        MAX
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-between rounded-lg bg-muted px-3 py-2.5 text-sm">
                    <span className="text-muted-foreground">Încasezi aproximativ</span>
                    <span className="font-semibold tabular-nums">${sellPreview.toFixed(2)}</span>
                  </div>
                  <Button type="submit" size="lg" disabled={ownedShares <= 0} className="h-10 w-full bg-down text-white hover:bg-down/85">
                    Vinde
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>

          {/* AFIȘARE ACȚIUNI DEȚINUTE */}
          <CardFooter className="grid grid-cols-2 gap-3 text-sm">
            {ownedShares > 0 ? (
              <>
                <div>
                  <div className="text-xs text-muted-foreground">Deții în total</div>
                  <div className="mt-0.5 font-semibold tabular-nums">{ownedShares.toFixed(4)} acțiuni</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Valoare totală</div>
                  <div className="mt-0.5 font-semibold tabular-nums">
                    ${stockPrice ? (ownedShares * stockPrice).toFixed(2) : "0.00"}
                  </div>
                </div>
              </>
            ) : (
              <p className="col-span-2 text-muted-foreground">Nu deții încă acțiuni {ticker}.</p>
            )}
          </CardFooter>
        </Card>
      </div>

      {/* COMENTARII */}
      <StockComment stockSymbol={ticker} />
    </div>
  );
};

export default CompanyProfile;
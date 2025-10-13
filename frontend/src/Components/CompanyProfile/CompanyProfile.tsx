import React, { useEffect, useState } from 'react'
import { CompanyKeyMetrics } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getKeyMetrics } from '../../api';
import RatioList from '../RatioList.tsx/RatioList';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber, formatLargeNonMonetaryNumber, formatRatio } from '../../Helpers/NumberFormatting';
import StockComment from '../StockComment/StockComment';

type Props = {}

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
  const ticker = useOutletContext<string>()
  const [companyData, setCompanyData] = useState<CompanyKeyMetrics>()
  useEffect(() =>{
    const getCompanyKeyMetrics = async () =>{
      const value = await getKeyMetrics(ticker)
      setCompanyData(value?.data[0])
    }
    getCompanyKeyMetrics()
  }, [])
  return <>
       {companyData ? (
        <>
        <RatioList data={companyData} configs={tableConfig}/>
        <StockComment stockSymbol={ticker} />
        </>
        
       ):(
        <Spinner/>
       )}

    </>
  
}

export default CompanyProfile
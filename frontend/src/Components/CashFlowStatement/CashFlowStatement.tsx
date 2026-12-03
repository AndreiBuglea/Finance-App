import React, { useEffect, useState } from 'react'
import { CompanyCashFlow } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getCashflowStatement } from '../../api';
import Table from '../Table/Table';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber } from '../../Helpers/NumberFormatting';

type Props = {}

const config = [
  {
    label: "Data",
    render: (company: CompanyCashFlow) => company.date,
  },
  {
    label: "Flux din activitatea operațională",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.operatingCashFlow),
  },
  {
    label: "Flux din investiții",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.netCashProvidedByInvestingActivities),
  },
  {
    label: "Flux din finanțare",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.netCashProvidedByFinancingActivities),
  },
  {
    label: "Numerar la sfârșitul perioadei",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.cashAtEndOfPeriod),
  },
  {
    label: "Investiții de capital (CapEx)",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.capitalExpenditure),
  },
  {
    label: "Emisiune de acțiuni",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.commonStockIssuance),
  },
  {
    label: "Flux de numerar liber",
    render: (company: CompanyCashFlow) =>
      formatLargeMonetaryNumber(company.freeCashFlow),
  },
];



const CashFlowStatement = (props: Props) => {

    const ticker = useOutletContext<string>()
    const [cashflowData, setCashflow] = useState<CompanyCashFlow[]>()

    useEffect(() => {
        const result = async () => {
            const value = await getCashflowStatement(ticker!)
            setCashflow(value?.data)
        }
        result()
    }, [])


  return <>
  {cashflowData ? (<>
  <Table title="Fluxuri de numerar (anual)" config={config} data={cashflowData}/>
  </>) : (<>
  <Spinner/>
  </>)}
  </>
}

export default CashFlowStatement
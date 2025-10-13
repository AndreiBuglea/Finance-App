import React, { useEffect, useState } from 'react'
import { CompanyIncomeStatement } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getIncomeStatement } from '../../api';
import Table from '../Table/Table';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber } from '../../Helpers/NumberFormatting';

type Props = {}

const configs = [
  {
    label: "Date",
    render: (company: CompanyIncomeStatement) => company.date,
  },
  {
    label: "Period",
    render: (company: CompanyIncomeStatement) => company.period,
  },
  {
    label: "Revenue",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.revenue),
  },
  {
    label: "Cost Of Revenue",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.costOfRevenue),
  },
  {
    label: "Gross Profit",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.grossProfit),
  },
  {
    label: "Operating Expenses",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.operatingExpenses),
  },
  {
    label: "Operating Income",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.operatingIncome),
  },
  {
    label: "Income Before Taxes",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.incomeBeforeTax),
  },
  {
    label: "Income Tax Expense",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.incomeTaxExpense),
  },
  {
    label: "Net Income",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.netIncome),
  },
];



const IncomeStatement = (props: Props) => {

  const ticker = useOutletContext<string>()
  const [incomeStatement, setIncomeStatement] = useState<CompanyIncomeStatement[]>()
  useEffect(()=>{
    const incomeStatementFetch = async () =>{
          const value = await getIncomeStatement(ticker)
          setIncomeStatement(value?.data)
        }
        incomeStatementFetch()
  }, [])
  return <>
  {incomeStatement ? (<><Table config={configs} data={incomeStatement}></Table></>) : (<Spinner/>)}

  </>
}

export default IncomeStatement
import React, { useEffect, useState } from 'react'
import { CompanyIncomeStatement } from '../../company';
import { useOutletContext } from 'react-router-dom';
import { getIncomeStatement } from '../../api';
import Table from '../Table/Table';
import Spinner from '../Spinner/Spinner';
import { formatLargeMonetaryNumber } from '../../Helpers/NumberFormatting';
import { translatePeriod } from '../../Helpers/Translations';

type Props = {}

const configs = [
  {
    label: "Data",
    render: (company: CompanyIncomeStatement) => company.date,
  },
  {
    label: "Perioada",
    render: (company: CompanyIncomeStatement) => translatePeriod(company.period),
  },
  {
    label: "Venituri",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.revenue),
  },
  {
    label: "Costul veniturilor",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.costOfRevenue),
  },
  {
    label: "Profit brut",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.grossProfit),
  },
  {
    label: "Cheltuieli operaționale",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.operatingExpenses),
  },
  {
    label: "Profit operațional",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.operatingIncome),
  },
  {
    label: "Profit înainte de impozitare",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.incomeBeforeTax),
  },
  {
    label: "Impozit pe profit",
    render: (company: CompanyIncomeStatement) =>
      formatLargeMonetaryNumber(company.incomeTaxExpense),
  },
  {
    label: "Profit net",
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
  {incomeStatement ? (<Table title="Contul de profit și pierdere (anual)" config={configs} data={incomeStatement} />) : (<Spinner/>)}

  </>
}

export default IncomeStatement
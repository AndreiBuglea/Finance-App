import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CompanyProfile } from '../../company';
import { getCompanyProfile } from '../../api';
import SideBar from '../../Components/SideBar/SideBar';
import CompanyDashboard from '../../Components/CompanyDashboard/CompanyDashboard';
import Tile from '../../Components/Tile/Tile';
import Spinner from '../../Components/Spinner/Spinner';
import { formatLargeMonetaryNumber } from '../../Helpers/NumberFormatting';

interface Props {}

const CompanyPage = (props: Props) => {
  let {ticker} = useParams();
  const [company, setCompany] = useState<CompanyProfile>();

  useEffect(()=>{
    const getProfileInit = async () => {
  const result = await getCompanyProfile(ticker!);

  console.log("FMP PROFILE RESPONSE:", result?.data);
  console.log("FMP FIRST COMPANY:", result?.data?.[0]);

  setCompany(result?.data?.[0]);
}
    getProfileInit();
  }, [ticker])
  return (
    <>
    {company ? (
      <div className="w-full relative flex ct-docs-disable-sidebar-content overflow-x-hidden">

          <SideBar />

          <CompanyDashboard ticker={ticker!}>
            <Tile title='Company Name' subtitle={company.companyName}></Tile>
            <Tile title='Price' subtitle={"$" + company.price.toString()}></Tile>
            <Tile title='Sector' subtitle={company.sector}></Tile>
            <Tile title='Last Dividend' subtitle={ company.lastDividend.toString()}></Tile>
            <p className="bg-white shadow rounded text-medium font-medium text-gray-900 p-3 mt-1 m-4">
              {company.description}
            </p>
          </CompanyDashboard>

        </div>
    ):(
      <Spinner/>
    )}
    </>
  )
}

export default CompanyPage
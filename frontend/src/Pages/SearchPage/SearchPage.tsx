
import React, { ChangeEvent, SyntheticEvent, useEffect, useState } from 'react'
import { searchCompanies } from '../../api';
import Search from '../../Components/Search/Search';
import ListPortfolio from '../../Components/Portfolio/ListPortfolio/ListPortfolio';
import CardList from '../../Components/Card/CardList/CardList';
import { CompanySearch } from '../../company';
import { PortfolioGet } from '../../Models/Portfolio';
import { portfolioAddAPI, portfolioDeleteAPI, portfolioGetAPI } from '../../Services/PortfolioService';
import { toast } from 'react-toastify';

interface Props {}

const SearchPage = (props: Props) => {
    const [search, setSearch] = useState<string>("");
    const [portfolioValues, setPortfolioValues] = useState<PortfolioGet[] | null>([]);
    const [searchResult, setSearchResult] = useState<CompanySearch[]>([]);
    const [serverError, setServerError] = useState<string>("");

    // AI analysis state
    const [analyzingTicker, setAnalyzingTicker] = useState<string | null>(null);

    useEffect(() => {
        getPortfolio()
    }, [])

    const onPortfolioCreate = (e: any) => {
    e.preventDefault(); 
    portfolioAddAPI(e.target[0].value, 0) 
        .then((res) => {
            if (res?.status === 204 || res?.status === 200 || res?.status === 201) {
                toast.success("Stock added to portfolio!");
                getPortfolio();
            }
        }).catch(() => {
            toast.warning("Could not create portfolio item!");
        });
};

    const onPortfolioDelete = (e: any) => {
        portfolioDeleteAPI(e.target[0].value)
            .then((res) => {
                if (res?.status === 204) {
                    toast.success("Stock deleted from portfolio!")
                    getPortfolio()
                }
            }).catch(() => {
                toast.warning("Could not delete portfolio item!")
            })
    }

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    }

    const getPortfolio = () => {
        portfolioGetAPI()
            .then((res) => {
                if (res?.data) {
                    setPortfolioValues(res.data)
                }
            }).catch(() => {
                toast.warning("Could not get portfolio values!")
            })
    }

    const onSearchSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setServerError("");

        const result = await searchCompanies(search);

        if (typeof result === "string") {
            setServerError(result);
        } else if (Array.isArray(result.data)) {
            setSearchResult(result.data);
        }
    }

 

    


    return (
        <div className="App">
            <Search
                onSearchSubmit={onSearchSubmit}
                search={search}
                handleSearchChange={handleSearchChange}
            />

            <ListPortfolio
                portfolioValues={portfolioValues!}
                onPortfolioDelete={onPortfolioDelete} 
              
               />

            <CardList
                searchResults={searchResult}
                onPortfolioCreate={onPortfolioCreate}
               
            />

            {serverError && <h1>{serverError}</h1>}

            
        </div>
    )
}

export default SearchPage

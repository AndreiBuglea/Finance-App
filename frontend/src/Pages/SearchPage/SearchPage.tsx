
import React, { ChangeEvent, SyntheticEvent, useEffect, useState } from 'react'
import { getCompanyProfile, peekCompanyPrice, searchCompanies } from '../../api';
import Search from '../../Components/Search/Search';
import ListPortfolio from '../../Components/Portfolio/ListPortfolio/ListPortfolio';
import CardList from '../../Components/Card/CardList/CardList';
import { CompanySearch } from '../../company';
import { PortfolioGet, Purchase } from '../../Models/Portfolio';
import { portfolioAddAPI, portfolioDeleteAPI, portfolioGetAPI, portfolioPurchasesGetAPI } from '../../Services/PortfolioService';
import PortfolioAnalyst from '../../Components/PortfolioAnalyst/PortfolioAnalyst';
import { toast } from 'sonner';

interface Props {}

const SearchPage = (props: Props) => {
    const [search, setSearch] = useState<string>("");
    const [portfolioValues, setPortfolioValues] = useState<PortfolioGet[] | null>([]);
    const [searchResult, setSearchResult] = useState<CompanySearch[]>([]);
    const [serverError, setServerError] = useState<string>("");
    const [hasSearched, setHasSearched] = useState<boolean>(false);

    // istoricul cumpărărilor (prețul fiecărei cumpărări) și prețurile curente (din cache-ul FMP)
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [prices, setPrices] = useState<Record<string, number>>({});

    useEffect(() => {
        getPortfolio()
        getPurchases()
    }, [])

    const getPurchases = () => {
        portfolioPurchasesGetAPI().then((res) => {
            if (res?.data) setPurchases(res.data)
        })
    }

    const onPortfolioCreate = (e: any) => {
    e.preventDefault(); 
    portfolioAddAPI(e.target[0].value, 0) 
        .then((res) => {
            if (res?.status === 204 || res?.status === 200 || res?.status === 201) {
                toast.success("Acțiunea a fost adăugată în portofoliu!");
                getPortfolio();
            }
        }).catch(() => {
            toast.warning("Nu am putut adăuga acțiunea în portofoliu!");
        });
};

    const onPortfolioDelete = (e: any) => {
        e.preventDefault()
        portfolioDeleteAPI(e.target[0].value)
            .then((res) => {
                // backend-ul răspunde cu 200 (Ok); înainte se verifica doar 204, deci lista nu se actualiza
                if (res?.status === 200 || res?.status === 204) {
                    toast.success("Acțiunea a fost ștearsă din portofoliu!")
                    getPortfolio()
                    getPurchases()
                }
            }).catch(() => {
                toast.warning("Nu am putut șterge acțiunea din portofoliu!")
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
                    // prețurile deja aflate în cache (fără cereri FMP noi)
                    const cached: Record<string, number> = {}
                    res.data.forEach((p) => {
                        const price = peekCompanyPrice(p.symbom)
                        if (price) cached[p.symbom.toUpperCase()] = price
                    })
                    setPrices((old) => ({ ...cached, ...old }))

                    // pentru fiecare acțiune cerem și prețul curent (profilul FMP).
                    // getCompanyProfile are cache de 15 minute și unește cererile identice,
                    // deci la un refresh rapid nu se face nicio cerere nouă către FMP.
                    res.data.forEach((p) => {
                        const symbol = p.symbom.toUpperCase()
                        getCompanyProfile(symbol).then((profile) => {
                            const price = profile?.data?.[0]?.price
                            if (price) setPrices((old) => ({ ...old, [symbol]: price }))
                        })
                    })
                }
            }).catch(() => {
                toast.warning("Nu am putut încărca portofoliul!")
            })
    }

    const onSearchSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setServerError("");

        if (!search.trim()) return;
        const result = await searchCompanies(search);
        setHasSearched(true);

        if (typeof result === "string") {
            setServerError(result);
        } else if (Array.isArray(result.data)) {
            setSearchResult(result.data);
        }
    }

 

    


    return (
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 md:px-6 md:py-10">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Panou principal</h1>
                <p className="mt-1 text-muted-foreground">Caută o companie sau urmărește acțiunile din portofoliu.</p>
            </header>

            <section className="space-y-4">
                <Search
                    onSearchSubmit={onSearchSubmit}
                    search={search}
                    handleSearchChange={handleSearchChange}
                />

                {serverError && (
                    <div className="rounded-xl border border-down/30 bg-down/10 px-4 py-3 text-sm text-down">
                        {serverError}
                    </div>
                )}

                {/* rezultatele apar doar după o căutare */}
                {hasSearched && !serverError && (
                    <div>
                        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                            Rezultate {searchResult.length > 0 && `(${searchResult.length})`}
                        </h2>
                        <CardList
                            searchResults={searchResult}
                            onPortfolioCreate={onPortfolioCreate}
                        />
                    </div>
                )}
            </section>

            <PortfolioAnalyst
                portfolio={portfolioValues ?? []}
                onMarketData={(fresh) => setPrices((old) => ({ ...old, ...fresh }))}
            />

            <ListPortfolio
                portfolioValues={portfolioValues ?? []}
                onPortfolioDelete={onPortfolioDelete}
                purchases={purchases}
                prices={prices}
                onPurchasesChanged={getPurchases}
            />
        </div>
    )
}

export default SearchPage

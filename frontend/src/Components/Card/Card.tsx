
import React, { JSX, SyntheticEvent } from 'react'
import './Card.css'
import { CompanySearch } from '../../company';
import AddPortfolio from '../Portfolio/AddPortfolio/AddPortfolio';
import { Link } from 'react-router-dom';
import DeletePortfolio from '../Portfolio/DeletePortfolio/DeletePortfolio';

interface Props {
    id: string;
    searchResult: CompanySearch;
    onPortfolioCreate: (e: SyntheticEvent) => void;
   
}

const Card: React.FC<Props> = ({
    id,
    searchResult,
    onPortfolioCreate
}: Props): JSX.Element => {
    return (
        <div
            className="flex flex-col items-center justify-between w-full p-6 bg-slate-100 rounded-lg md:flex-row"
            key={id}
            id={id}
        >
            <Link
                to={`/company/${searchResult.symbol}/company-profile`}
                className="font-bold text-center text-veryDarkViolet md:text-left"
            >
                {searchResult.name} ({searchResult.symbol})

                <p className="text-veryDarkBlue">{searchResult.currency}</p>

                <p className="font-bold text-veryDarkBlue">
                    {searchResult.exchange} - {searchResult.exchangeFullName}
                </p>
            </Link>

            <div className="flex items-center gap-3 mt-4 md:mt-0">
               

                
               
            </div>
        </div>
    );
}

export default Card;

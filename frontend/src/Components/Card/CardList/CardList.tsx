
import React, { JSX, SyntheticEvent } from 'react'
import Card from '../Card'
import { CompanySearch } from '../../../company'

interface Props {
    searchResults: CompanySearch[];
    onPortfolioCreate: (e: SyntheticEvent) => void;
    
    
}

const CardList: React.FC<Props> = ({
    searchResults,
    onPortfolioCreate,
  
}: Props): JSX.Element => {
    return (
        <>
            {searchResults.length > 0 ? (
                searchResults.map((result) => (
                    <Card
                        id={result.symbol}
                        key={result.symbol}
                        searchResult={result}
                        onPortfolioCreate={onPortfolioCreate}
                        
                        
                    />
                ))
            ) : (
                <p className="mb-3 mt-3 text-xl font-semibold text-center md:text-xl">
                    No results!
                </p>
            )}
        </>
    )
}

export default CardList

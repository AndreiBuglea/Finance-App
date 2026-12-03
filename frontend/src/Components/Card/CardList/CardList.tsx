import React, { JSX, SyntheticEvent } from 'react'
import { SearchX } from 'lucide-react'
import Card from '../Card'
import { CompanySearch } from '../../../company'
import { Card as UiCard, CardContent } from '@/Components/ui/card'
import { Separator } from '@/Components/ui/separator'

interface Props {
  searchResults: CompanySearch[];
  onPortfolioCreate: (e: SyntheticEvent) => void;
}

const CardList: React.FC<Props> = ({ searchResults, onPortfolioCreate }: Props): JSX.Element => {
  if (searchResults.length === 0) {
    return (
      <UiCard>
        <CardContent className="flex flex-col items-center py-10 text-center">
          <SearchX className="size-8 text-muted-foreground" />
          <p className="mt-3 font-semibold">Niciun rezultat!</p>
          <p className="mt-1 text-sm text-muted-foreground">Încearcă simbolul bursier (ex. AAPL).</p>
        </CardContent>
      </UiCard>
    )
  }

  return (
    <UiCard className="gap-0 py-0">
      {searchResults.map((result, i) => (
        <React.Fragment key={result.symbol}>
          {i > 0 && <Separator />}
          <Card id={result.symbol} searchResult={result} onPortfolioCreate={onPortfolioCreate} />
        </React.Fragment>
      ))}
    </UiCard>
  )
}

export default CardList

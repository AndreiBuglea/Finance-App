import React, { ChangeEvent, JSX, SyntheticEvent } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { Input } from '@/Components/ui/input'
import { Button } from '@/Components/ui/button'

interface Props {
  onSearchSubmit: (e: SyntheticEvent) => void;
  search: string | undefined;
  handleSearchChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

// Bara de căutare din Panoul principal (shadcn/ui: Input + Button)
const Search: React.FC<Props> = ({ onSearchSubmit, search, handleSearchChange }: Props): JSX.Element => {
  return (
    <form onSubmit={onSearchSubmit} className="flex gap-2" role="search">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="search-input"
          className="h-11 bg-card pl-10 text-base shadow-sm"
          placeholder="Caută după simbol (ex. AAPL, TSLA, MSFT)"
          value={search}
          onChange={handleSearchChange}
          autoComplete="off"
        />
      </div>
      <Button type="submit" size="lg" className="h-11 px-5">
        Caută
      </Button>
    </form>
  )
}

export default Search

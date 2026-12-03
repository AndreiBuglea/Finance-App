import React, { JSX, SyntheticEvent } from 'react'
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CompanySearch } from '../../company';
import { Avatar, AvatarFallback } from '@/Components/ui/avatar';
import { Badge } from '@/Components/ui/badge';

interface Props {
  id: string;
  searchResult: CompanySearch;
  onPortfolioCreate: (e: SyntheticEvent) => void;
}

// Un rând din rezultatele căutării (lista e în CardList, într-un Card shadcn)
const Card: React.FC<Props> = ({ id, searchResult }: Props): JSX.Element => {
  return (
    <Link
      id={id}
      to={`/company/${searchResult.symbol}/company-profile`}
      className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/60"
    >
      <Avatar size="lg" className="rounded-lg after:rounded-lg">
        <AvatarFallback className="rounded-lg bg-primary/15 text-[11px] font-bold text-foreground">
          {searchResult.symbol.slice(0, 4)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{searchResult.name}</div>
        <div className="truncate text-sm text-muted-foreground">
          {searchResult.symbol} · {searchResult.exchangeFullName || searchResult.exchange}
        </div>
      </div>
      <Badge variant="outline" className="hidden sm:inline-flex">{searchResult.currency}</Badge>
      <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
    </Link>
  );
}

export default Card;

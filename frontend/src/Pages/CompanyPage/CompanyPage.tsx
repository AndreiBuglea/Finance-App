import React, { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { ExternalLink, TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { CompanyProfile } from '../../company';
import { getCompanyProfile } from '../../api';
import SideBar from '../../Components/SideBar/SideBar';
import CompanyDashboard from '../../Components/CompanyDashboard/CompanyDashboard';
import Tile from '../../Components/Tile/Tile';
import Spinner from '../../Components/Spinner/Spinner';
import { formatLargeMonetaryNumber } from '../../Helpers/NumberFormatting';
import { translateSector } from '../../Helpers/Translations';

interface Props {}

const CompanyPage = (props: Props) => {
  let { ticker } = useParams();
  const location = useLocation();
  const [company, setCompany] = useState<CompanyProfile>();
  const [showFullDescription, setShowFullDescription] = useState(false);

  useEffect(() => {
    const getProfileInit = async () => {
      const result = await getCompanyProfile(ticker!);
      setCompany(result?.data?.[0]);
    }
    getProfileInit();
  }, [ticker])

  if (!company) return <Spinner />;

  const up = (company.change ?? 0) >= 0;
  const onProfileTab = location.pathname.endsWith('company-profile');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-6">
      {/* ---------- antetul companiei (shadcn/ui: Card, Avatar, Badge) ---------- */}
      <Card>
        <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar className="size-14 rounded-xl bg-white after:rounded-xl">
              {company.image && <AvatarImage src={company.image} alt="" className="rounded-xl object-contain p-2" />}
              <AvatarFallback className="rounded-xl bg-primary/15 font-bold text-foreground">
                {company.symbol.slice(0, 4)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-tight">{company.companyName}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge>{company.symbol}</Badge>
                <Badge variant="secondary">{company.exchange}</Badge>
                <Badge variant="outline">{translateSector(company.sector)}</Badge>
                {company.website && (
                  <Badge variant="outline" asChild>
                    <a href={company.website} target="_blank" rel="noreferrer">
                      Site <ExternalLink />
                    </a>
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-3xl font-bold tabular-nums">${company.price.toFixed(2)}</div>
            <div className={`inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${up ? 'text-up' : 'text-down'}`}>
              {up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
              {up ? '+' : ''}{company.change?.toFixed(2)} ({up ? '+' : ''}{company.changePercentage?.toFixed(2)}%) azi
            </div>
          </div>
        </CardContent>
      </Card>

      <SideBar />

      <CompanyDashboard ticker={ticker!}>
        {onProfileTab && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Tile title='Sector' subtitle={translateSector(company.sector)} />
              <Tile title='Industrie' subtitle={company.industry || '–'} />
              <Tile title='Cap. bursieră' subtitle={String(formatLargeMonetaryNumber(company.marketCap))} />
              <Tile title='Ultimul dividend' subtitle={company.lastDividend ? `$${company.lastDividend.toFixed(2)}` : '–'} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Despre companie</CardTitle>
                {company.ceo && <CardDescription>CEO: {company.ceo}</CardDescription>}
              </CardHeader>
              <CardContent>
                <p className={`leading-relaxed text-muted-foreground ${showFullDescription ? '' : 'line-clamp-3'}`}>
                  {company.description}
                </p>
                <Button variant="link" className="mt-1 h-auto px-0 text-foreground" onClick={() => setShowFullDescription((v) => !v)}>
                  {showFullDescription ? 'Arată mai puțin' : 'Citește mai mult'}
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </CompanyDashboard>
    </div>
  )
}

export default CompanyPage

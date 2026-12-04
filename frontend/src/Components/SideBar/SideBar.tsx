import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Activity, ArrowLeftRight, BarChart3, Layers, Repeat } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/Components/ui/tabs'

type Props = {}

const TABS = [
  { to: 'company-profile', label: 'Profilul companiei', icon: Activity },
  { to: 'income-statement', label: 'Contul de profit și pierdere', icon: BarChart3 },
  { to: 'balance-sheet', label: 'Bilanț', icon: Layers },
  { to: 'cashflow-statement', label: 'Fluxuri de numerar', icon: Repeat },
  { to: 'trade-history', label: 'Cumpărări / vânzări', icon: ArrowLeftRight },
]

// Navigarea între secțiunile unei companii (shadcn/ui Tabs).
// Tab-ul activ vine din adresa paginii; la click schimbăm adresa (conținutul îl afișează <Outlet/>).
const SideBar = (props: Props) => {
  const location = useLocation()
  const navigate = useNavigate()
  const active = TABS.find((t) => location.pathname.endsWith(t.to))?.to ?? 'company-profile'

  return (
    <Tabs value={active} onValueChange={(value) => navigate(value)}>
      {/* pb-2 + overflow-y-hidden: linia tab-ului activ stă sub listă și altfel ar apărea o bară de scroll */}
      <div className="-mx-4 overflow-x-auto overflow-y-hidden px-4 pb-2 md:mx-0 md:px-0">
        <TabsList variant="line" className="h-10 gap-2">
          {TABS.map(({ to, label, icon: Icon }) => (
            <TabsTrigger key={to} value={to} className="px-3">
              <Icon />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  )
}

export default SideBar

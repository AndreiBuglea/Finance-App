import React from 'react'
import { Outlet } from 'react-router-dom'

type Props = {
  children: React.ReactNode
  ticker: string
}

// Conținutul paginii unei companii: ce primește ca `children` + tab-ul activ (Outlet)
const CompanyDashboard = ({ children, ticker }: Props) => {
  return (
    <div className="space-y-6">
      {children}
      <Outlet context={ticker} />
    </div>
  )
}

export default CompanyDashboard

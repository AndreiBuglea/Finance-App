import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBarChart2, FiPieChart, FiShield, FiCpu } from 'react-icons/fi'
import { useAuth } from '../../Context/useAuth'
import { Button } from '@/Components/ui/button'
import { Badge } from '@/Components/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card'

interface Props {}

// Mini-grafic decorativ pentru „previzualizarea” aplicației din dreapta
const PREVIEW_POINTS = [30, 34, 31, 38, 36, 44, 41, 49, 47, 55, 52, 61, 58, 66, 71, 68, 77]

const PreviewChart = () => {
  const w = 320
  const h = 120
  const max = Math.max(...PREVIEW_POINTS)
  const min = Math.min(...PREVIEW_POINTS)
  const pts = PREVIEW_POINTS.map((v, i) => [
    (i / (PREVIEW_POINTS.length - 1)) * w,
    h - ((v - min) / (max - min)) * (h - 10) - 5,
  ])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-32 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--up)", stopOpacity: 0.35 }} />
          <stop offset="100%" style={{ stopColor: "var(--up)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${line}L${w},${h}L0,${h}Z`} fill="url(#hero-fill)" />
      <path d={line} fill="none" style={{ stroke: "var(--up)" }} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

const FEATURES = [
  { icon: FiBarChart2, title: 'Grafice interactive', text: 'Istoric pe 5 ani, lumânări, volum și medii mobile.' },
  { icon: FiPieChart, title: 'Situații financiare', text: 'Bilanț, profit și pierdere, fluxuri de numerar.' },
  { icon: FiCpu, title: 'Analiză AI', text: 'Recomandări rapide pentru acțiunile din portofoliu.' },
  { icon: FiShield, title: 'Fără zgomot', text: 'Doar date, fără alarmism și știri false.' },
]

const Hero = (props: Props) => {
  const { isLoggedIn } = useAuth()
  return (
    <section className="relative overflow-hidden">
      {/* fundal decorativ */}
      <div className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at top, black 30%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at top, black 30%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 md:px-6 lg:grid-cols-2 lg:pt-24">
        <div className="text-center lg:text-left">
          <Badge variant="outline" className="h-7 gap-2 rounded-full bg-card/70 px-3 backdrop-blur">
            <span className="size-1.5 rounded-full bg-up" />
            Date de piață actualizate zilnic
          </Badge>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Date financiare,{' '}
            <span className="bg-linear-to-r from-primary to-chart-3 bg-clip-text text-transparent">
              fără știri.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground lg:mx-0">
            Caută documente financiare relevante, fără alarmism și știri false.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link to="/search">
                Începe acum <FiArrowRight />
              </Link>
            </Button>
            {!isLoggedIn() && (
              <Button asChild variant="outline" size="lg" className="h-12 px-6 text-base">
                <Link to="/login">Am deja cont</Link>
              </Button>
            )}
          </div>
        </div>

        {/* previzualizare aplicație */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-tr from-primary/30 to-transparent blur-2xl" />
          <div className="panel relative p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Apple Inc. · AAPL</div>
                <div className="mt-1 text-3xl font-bold tabular-nums">$342.56</div>
                <div className="text-sm font-semibold text-up tabular-nums">+3.06 (+0.90%)</div>
              </div>
              <div className="flex gap-1 rounded-lg bg-surface2 p-1 text-xs font-semibold">
                {['1L', '6L', '1A'].map((r, i) => (
                  <span key={r} className={`rounded-md px-2 py-1 ${i === 2 ? 'bg-surface text-fg shadow-sm' : 'text-muted-foreground'}`}>
                    {r}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <PreviewChart />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center">
              {[
                ['Cap. bursieră', '$5.0T'],
                ['Profit net', '$132.2B'],
                ['Maxim 52S', '360.83'],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</div>
                  <div className="mt-0.5 font-semibold tabular-nums">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* funcționalități */}
      <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-24 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="transition hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader>
              <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <CardTitle className="mt-3 font-semibold">{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default Hero

import React from 'react'
import { Button } from '@/Components/ui/button'

type Props = {}

// Pagină de test pentru design (http://localhost:5173/design-guide).
// Aici poți încerca componentele shadcn/ui înainte să le folosești în aplicație.
const DesignPage = (props: Props) => {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Pagina de design</h1>
        <p className="mt-1 text-muted-foreground">Componente shadcn/ui, cu paleta aplicației.</p>
      </header>

      <section className="panel space-y-4 p-6">
        <h2 className="section-title">Button (shadcn/ui)</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Implicit</Button>
          <Button variant="secondary">Secundar</Button>
          <Button variant="outline">Contur</Button>
          <Button variant="ghost">Transparent</Button>
          <Button variant="destructive">Șterge</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Mic</Button>
          <Button size="default">Normal</Button>
          <Button size="lg">Mare</Button>
          <Button disabled>Dezactivat</Button>
        </div>
      </section>
    </div>
  )
}

export default DesignPage

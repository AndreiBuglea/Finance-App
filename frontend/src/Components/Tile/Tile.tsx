import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card'

type Props = {
  title: string
  subtitle: string
}

const Tile = ({ title, subtitle }: Props) => {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="uppercase text-xs">{title}</CardDescription>
        <CardTitle className="text-lg">{subtitle}</CardTitle>
      </CardHeader>
    </Card>
  )
}

export default Tile
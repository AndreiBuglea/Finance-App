import { Card, CardHeader, CardTitle } from "@/Components/ui/card";
import {
  Table as UiTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/Components/ui/table";

type Props = {
  config: any
  data: any
  title?: string
}

// Tabel pentru situațiile financiare (shadcn/ui Card + Table).
// Prima coloană (data) la stânga, numerele la dreapta; pe ecrane mici se derulează orizontal.
const Table = ({ config, data, title }: Props) => {
  return (
    <Card className="gap-0 py-0">
      {title && (
        <CardHeader className="border-b py-4">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        </CardHeader>
      )}
      <UiTable>
        <TableHeader className="bg-muted/50">
          <TableRow>
            {config.map((col: any, i: number) => (
              <TableHead
                key={i}
                className={`px-4 text-xs uppercase tracking-wide text-muted-foreground ${i === 0 ? "text-left" : "text-right"}`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((company: any, r: number) => (
            <TableRow key={r}>
              {config.map((col: any, i: number) => (
                <TableCell key={i} className={`px-4 py-3 tabular-nums ${i === 0 ? "font-medium" : "text-right"}`}>
                  {col.render(company)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </UiTable>
    </Card>
  )
}

export default Table

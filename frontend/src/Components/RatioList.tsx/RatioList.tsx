import React from "react";
import { Info } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/Components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/Components/ui/tooltip";

type Props = {
  configs: any;
  data: any;
  title?: string;
};

// Listă „etichetă … valoare” (indicatori, bilanț). Explicația apare la hover pe „i” (shadcn/ui Tooltip).
const RatioList = ({ configs, data, title }: Props) => {
  return (
    <Card className="w-full gap-0 py-0">
      {title && (
        <CardHeader className="border-b py-4">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        </CardHeader>
      )}
      <ul className="divide-y">
        {configs.map((row: any, i: number) => (
          <li key={i} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-medium">
              {row.label}
              {row.subTitle && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button type="button" aria-label="Explicație" className="text-muted-foreground hover:text-foreground">
                      <Info className="size-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">{row.subTitle}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="shrink-0 text-right font-semibold tabular-nums">{row.render(data)}</div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default RatioList;

"use client"

import * as React from "react"
import { Pie, PieChart } from "recharts"

import { CardContent } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { DELIVERY_COLOR } from "@/utils/chart"
import ComponentCard from "../TailAdminComponents/common/ComponentCard"

export const description = "A donut chart with centered total and a legend on the right"


const chartData = [
  { key: "levererat", value: 145692, fill: "var(--color-levererat)" },
  { key: "egen", value: 32901, fill: "var(--color-egen)" },
  { key: "forlust", value: 33032, fill: "var(--color-forlust)" },
]

const chartConfig = {
  value: {
    label: "Producerat",
  },
  levererat: {
    label: "Levererat",
    color: DELIVERY_COLOR,
  },
  egen: {
    label: "Egen förbrukning",
    color: "#98a2b3", // gray-400
  },
  forlust: {
    label: "Förlust",
    color: "#f04438", // error-500
  },
} satisfies ChartConfig

const UNIT = "m³"

const fmt = (n: number) => n.toLocaleString("sv-SE")

export function ChartPieDonutText() {
  const total = React.useMemo(
    () => chartData.reduce((acc, curr) => acc + curr.value, 0),
    []
  )

  return (
    <ComponentCard className="flex flex-col" title="Produktionsflöde" desc="Vart tar vattnet vägen">
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-6 pb-4 sm:flex-row sm:gap-10">

        <div className="relative h-[260px] w-full max-w-[260px]">
          <ChartContainer config={chartConfig} className="aspect-auto h-full w-full">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, name) => (
                      <>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: `var(--color-${name})` }}
                        />
                        <span className="text-muted-foreground">
                          {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                        </span>
                        <span className="ml-auto flex items-baseline gap-0.5 pl-3 font-mono font-medium tabular-nums text-foreground">
                          {fmt(Number(value))}
                          <span className="font-normal text-muted-foreground">{UNIT}</span>
                        </span>
                      </>
                    )}
                  />
                }
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="key"
                innerRadius="62%"
                outerRadius="100%"
                strokeWidth={5}
              />
            </PieChart>
          </ChartContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold leading-tight text-foreground">
              {fmt(total)}
            </span>
            <span className="text-xs text-muted-foreground">{UNIT} producerat</span>
          </div>
        </div>

        {/* Legend till höger (under donuten på smala skärmar) */}
        <ul className="flex flex-col gap-3 text-sm">
          {chartData.map((d) => {
            const cfg = chartConfig[d.key as keyof typeof chartConfig]
            const pct = total > 0 ? Math.round((d.value / total) * 100) : 0
            return (
              <li key={d.key} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: `var(--color-${d.key})` }}
                />
                <span className="text-muted-foreground">{cfg.label}</span>
                <span className="ml-1 font-medium text-foreground">
                  {fmt(d.value)} {UNIT}
                </span>
                <span className="text-muted-foreground">({pct} %)</span>
              </li>
            )
          })}
        </ul>
      </CardContent>
      <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. 
          </p>
    </ComponentCard>
  )
}
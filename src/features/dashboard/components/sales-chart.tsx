import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { AsyncContent } from "@/components/feedback/async-content"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { HourRevenue } from "@/features/dashboard/lib/stats"
import { formatMoney } from "@/lib/format"

const chartConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
} satisfies ChartConfig

// Defined outside the component so the tooltip isn't recreated on every render.
function renderRevenue(euros: unknown) {
  return (
    <div className="flex w-full justify-between gap-4">
      <span className="text-muted-foreground">Revenue</span>
      <span className="font-medium tabular-nums">{formatMoney(Number(euros) * 100)}</span>
    </div>
  )
}

interface SalesChartProps {
  points: HourRevenue[] | undefined
  error: Error | null
  onRetry: () => void
}

export function SalesChart({ points, error, onRetry }: SalesChartProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Today at a glance</CardTitle>
        <CardDescription>Revenue per hour</CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncContent
          data={points}
          error={error}
          onRetry={onRetry}
          skeleton={<Skeleton className="h-64 w-full" />}
        >
          {(data) => (
            <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
                <defs>
                  <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis
                  dataKey="hour"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(euros: number) => `€${euros}`}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent formatter={renderRevenue} />}
                />
                <Area
                  dataKey="revenue"
                  type="monotone"
                  fill="url(#fillRevenue)"
                  stroke="var(--color-revenue)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ChartContainer>
          )}
        </AsyncContent>
      </CardContent>
    </Card>
  )
}

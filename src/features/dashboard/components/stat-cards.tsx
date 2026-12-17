import { Coffee01Icon, Invoice01Icon, Money03Icon, Wallet01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { DayTotals } from "@/features/dashboard/lib/stats"
import { formatMoney, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Stat {
  label: string
  hint: string
  icon: IconSvgElement
  /** Background and icon colour, from the chart palette. */
  tint: string
  value: (totals: DayTotals) => string
}

const STATS: Stat[] = [
  {
    label: "Revenue today",
    hint: "Everything rung up since opening",
    icon: Money03Icon,
    tint: "bg-chart-1/15 text-chart-1",
    value: (t) => formatMoney(t.revenueCents),
  },
  {
    label: "Sales",
    hint: "Receipts recorded today",
    icon: Invoice01Icon,
    tint: "bg-chart-2/20 text-chart-2",
    value: (t) => formatNumber(t.salesCount),
  },
  {
    label: "Average sale",
    hint: "Per receipt",
    icon: Wallet01Icon,
    tint: "bg-chart-4/15 text-chart-4",
    value: (t) => formatMoney(t.averageCents),
  },
  {
    label: "Items sold",
    hint: "Drinks and food served",
    icon: Coffee01Icon,
    tint: "bg-chart-3/15 text-chart-3",
    value: (t) => formatNumber(t.itemsSold),
  },
]

/** The day's key numbers. Shows "–" when sales couldn't be loaded. */
export function StatCards({ totals, isPending }: { totals?: DayTotals; isPending: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((stat) => (
        <Card key={stat.label} size="sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardDescription className="font-medium">{stat.label}</CardDescription>
            <div className={cn("flex size-9 items-center justify-center rounded-xl", stat.tint)}>
              <HugeiconsIcon icon={stat.icon} strokeWidth={2} className="size-4.5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            {isPending ? (
              <Skeleton className="h-8 w-28" />
            ) : (
              <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums">
                {totals ? stat.value(totals) : "–"}
              </CardTitle>
            )}
            <p className="text-xs text-muted-foreground">{stat.hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

import { Calendar03Icon, Refresh01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useIsFetching, useQueryClient } from "@tanstack/react-query"

import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { env } from "@/config/env"
import { RecentSales } from "@/features/dashboard/components/recent-sales"
import { SalesChart } from "@/features/dashboard/components/sales-chart"
import { StatCards } from "@/features/dashboard/components/stat-cards"
import { StockOverview } from "@/features/dashboard/components/stock-overview"
import { TopProducts } from "@/features/dashboard/components/top-products"
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard"
import { useNow } from "@/hooks/use-now"
import { formatDay, greeting } from "@/lib/format"

export function DashboardPage() {
  const now = useNow()
  const { sales, ingredients, stock, today, productName } = useDashboard(now)
  const retrySales = () => void sales.refetch()

  return (
    <>
      <PageHeader title="Dashboard">
        {env.demo && (
          <Badge variant="outline" className="text-muted-foreground">
            Demo data
          </Badge>
        )}
        <RefreshButton />
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{greeting(now)}</h2>
            <p className="text-muted-foreground">Here's how today is going at the bar.</p>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} className="size-4" />
            {formatDay(now)}
          </p>
        </div>

        <StatCards totals={today?.totals} isPending={sales.isPending} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <SalesChart points={today?.revenueByHour} error={sales.error} onRetry={retrySales} />
          <TopProducts
            products={today?.topProducts}
            productName={productName}
            error={sales.error}
            onRetry={retrySales}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <RecentSales
            sales={today?.sales}
            productName={productName}
            error={sales.error}
            onRetry={retrySales}
          />
          <StockOverview
            stock={stock.data}
            ingredients={ingredients.data}
            error={stock.error}
            onRetry={() => void stock.refetch()}
          />
        </div>
      </main>
    </>
  )
}

/** Reloads every query on the page. */
function RefreshButton() {
  const queryClient = useQueryClient()
  const fetching = useIsFetching() > 0
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={fetching}
      onClick={() => void queryClient.invalidateQueries()}
    >
      <HugeiconsIcon
        icon={Refresh01Icon}
        strokeWidth={2}
        data-icon="inline-start"
        className={fetching ? "animate-spin" : undefined}
      />
      Refresh
    </Button>
  )
}

import { CheckmarkCircle02Icon, WarehouseIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import type { Ingredient, StockLevel } from "@/api/types"
import { AsyncContent } from "@/components/feedback/async-content"
import { SkeletonList } from "@/components/feedback/skeleton-list"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatQuantity } from "@/lib/format"
import { cn } from "@/lib/utils"

const VISIBLE_ROWS = 6

interface StockOverviewProps {
  stock: StockLevel[] | undefined
  /** For names and units; stock still shows without them. */
  ingredients: Ingredient[] | undefined
  error: Error | null
  onRetry: () => void
}

export function StockOverview({ stock, ingredients, error, onRetry }: StockOverviewProps) {
  const outCount = stock?.filter(isOut).length ?? 0
  return (
    <Card>
      <CardHeader>
        <CardTitle>Stock</CardTitle>
        <CardDescription>
          {outCount > 0
            ? `${outCount} ${outCount === 1 ? "ingredient is" : "ingredients are"} out of stock`
            : "Lowest levels first"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncContent
          data={stock}
          error={error}
          onRetry={onRetry}
          skeleton={<SkeletonList rows={VISIBLE_ROWS} />}
          isEmpty={(data) => data.length === 0}
          empty={{
            icon: WarehouseIcon,
            title: "No stock counted yet",
            description: "Do a stock count and your levels will show up here.",
          }}
        >
          {(data) => (
            <>
              <StockList levels={data} ingredients={ingredients ?? []} />
              {outCount === 0 && (
                <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    strokeWidth={2}
                    className="size-3.5 text-primary"
                  />
                  Nothing has run out
                </p>
              )}
            </>
          )}
        </AsyncContent>
      </CardContent>
    </Card>
  )
}

// Inventory has no low-stock thresholds yet, so only "out of stock" is flagged.
const isOut = (level: StockLevel) => level.quantity <= 0

function StockList({ levels, ingredients }: { levels: StockLevel[]; ingredients: Ingredient[] }) {
  const byId = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]))
  // Lowest first, so what needs restocking is at the top.
  const rows = levels.toSorted((a, b) => a.quantity - b.quantity).slice(0, VISIBLE_ROWS)

  return (
    <ul className="divide-y">
      {rows.map((level) => {
        const ingredient = byId.get(level.ingredientId)
        const out = isOut(level)
        return (
          <li
            key={level.ingredientId}
            className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  out ? "bg-destructive" : "bg-primary/60",
                )}
              />
              <span className="truncate text-sm font-medium">
                {ingredient?.name ?? `Ingredient ${level.ingredientId.slice(0, 8)}`}
              </span>
            </div>
            {out ? (
              <Badge variant="destructive">Out of stock</Badge>
            ) : (
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {formatQuantity(level.quantity, ingredient?.unit)}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

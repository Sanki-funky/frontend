import { Coffee01Icon } from "@hugeicons/core-free-icons"

import { AsyncContent } from "@/components/feedback/async-content"
import { SkeletonList } from "@/components/feedback/skeleton-list"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ProductTotal } from "@/features/dashboard/lib/stats"
import { formatMoney } from "@/lib/format"

interface TopProductsProps {
  products: ProductTotal[] | undefined
  productName: (id: string) => string
  error: Error | null
  onRetry: () => void
}

export function TopProducts({ products, productName, error, onRetry }: TopProductsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Best sellers</CardTitle>
        <CardDescription>What guests are ordering today</CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncContent
          data={products}
          error={error}
          onRetry={onRetry}
          skeleton={<SkeletonList rows={5} />}
          isEmpty={(data) => data.length === 0}
          empty={{
            icon: Coffee01Icon,
            title: "Nothing sold yet",
            description: "Your best sellers will show up here after the first sale.",
          }}
        >
          {(data) => (
            <ol className="space-y-5">
              {data.map((product, index) => (
                <li key={product.productId} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-4 text-xs text-muted-foreground tabular-nums">
                        {index + 1}
                      </span>
                      <span className="truncate font-medium">{productName(product.productId)}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {product.quantity} sold · {formatMoney(product.revenueCents)}
                    </span>
                  </div>
                  {/* Bars are relative to the best seller, which is always first. */}
                  <Progress
                    value={(product.quantity / data[0].quantity) * 100}
                    className="h-1.5"
                    aria-label={`${productName(product.productId)} share`}
                  />
                </li>
              ))}
            </ol>
          )}
        </AsyncContent>
      </CardContent>
    </Card>
  )
}

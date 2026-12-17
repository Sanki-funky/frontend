import { Invoice01Icon } from "@hugeicons/core-free-icons"

import type { Sale } from "@/api/types"
import { AsyncContent } from "@/components/feedback/async-content"
import { SkeletonList } from "@/components/feedback/skeleton-list"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatMoney, formatTime } from "@/lib/format"

const VISIBLE_SALES = 8

interface RecentSalesProps {
  sales: Sale[] | undefined
  productName: (id: string) => string
  error: Error | null
  onRetry: () => void
}

export function RecentSales({ sales, productName, error, onRetry }: RecentSalesProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Recent sales</CardTitle>
        <CardDescription>The latest receipts from the till</CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncContent
          data={sales}
          error={error}
          onRetry={onRetry}
          skeleton={<SkeletonList rows={5} />}
          isEmpty={(data) => data.length === 0}
          empty={{
            icon: Invoice01Icon,
            title: "No sales yet today",
            description: "They'll appear here as soon as the till records one.",
          }}
        >
          {(data) => (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-20">Time</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.slice(0, VISIBLE_SALES).map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {formatTime(sale.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {sale.lines.map((line) => (
                          <Badge key={line.productId} variant="secondary" className="font-normal">
                            {line.quantity > 1 && (
                              <span className="font-semibold">{line.quantity}×</span>
                            )}
                            {productName(line.productId)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatMoney(sale.totalCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </AsyncContent>
      </CardContent>
    </Card>
  )
}

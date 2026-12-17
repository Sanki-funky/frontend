import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"

import { ingredientsQuery, productsQuery, salesQuery, stockQuery } from "@/api/queries"
import { dayTotals, isSameDay, revenueByHour, topProducts } from "@/features/dashboard/lib/stats"

/** Everything the dashboard shows, worked out from the services' data. */
export function useDashboard(now: Date) {
  const sales = useQuery(salesQuery)
  const products = useQuery(productsQuery)
  const ingredients = useQuery(ingredientsQuery)
  const stock = useQuery(stockQuery)

  const today = useMemo(() => {
    if (!sales.data) return undefined
    // sales-service returns at most 100 sales, so on a very busy day these
    // totals only cover the latest 100. Reporting will provide real totals.
    const todaysSales = sales.data.filter((sale) => isSameDay(new Date(sale.createdAt), now))
    return {
      sales: todaysSales,
      totals: dayTotals(todaysSales),
      revenueByHour: revenueByHour(todaysSales, now),
      topProducts: topProducts(todaysSales),
    }
  }, [sales.data, now])

  // If catalog is unavailable, sales still show, with a short ID for the name.
  const productName = useMemo(() => {
    const names = new Map(products.data?.map((product) => [product.id, product.name]))
    return (id: string) => names.get(id) ?? `Product ${id.slice(0, 8)}`
  }, [products.data])

  return { sales, ingredients, stock, today, productName }
}

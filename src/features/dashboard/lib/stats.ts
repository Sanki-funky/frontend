import type { Sale } from "@/api/types"

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export interface DayTotals {
  revenueCents: number
  salesCount: number
  itemsSold: number
  averageCents: number
}

export function dayTotals(sales: Sale[]): DayTotals {
  const revenueCents = sum(sales, (sale) => sale.totalCents)
  const itemsSold = sum(sales, (sale) => sum(sale.lines, (line) => line.quantity))
  return {
    revenueCents,
    salesCount: sales.length,
    itemsSold,
    averageCents: sales.length ? Math.round(revenueCents / sales.length) : 0,
  }
}

export interface HourRevenue {
  /** "07:00" */
  hour: string
  /** In euros, for the chart's axis. */
  revenue: number
}

/** The usual opening hour, so a quiet morning still shows a sensible chart. */
const OPENING_HOUR = 7

/** Revenue for every hour from opening (or the first sale, if earlier) to now. */
export function revenueByHour(sales: Sale[], now: Date): HourRevenue[] {
  const centsByHour = new Map<number, number>()
  for (const sale of sales) {
    const hour = new Date(sale.createdAt).getHours()
    centsByHour.set(hour, (centsByHour.get(hour) ?? 0) + sale.totalCents)
  }
  const first = Math.min(OPENING_HOUR, ...centsByHour.keys())
  const last = Math.max(now.getHours(), ...centsByHour.keys())

  return Array.from({ length: last - first + 1 }, (_, i) => first + i).map((hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    revenue: (centsByHour.get(hour) ?? 0) / 100,
  }))
}

export interface ProductTotal {
  productId: string
  quantity: number
  revenueCents: number
}

/** The products sold most often, by quantity. */
export function topProducts(sales: Sale[], limit = 5): ProductTotal[] {
  const totals = new Map<string, ProductTotal>()
  for (const line of sales.flatMap((sale) => sale.lines)) {
    const total = totals.get(line.productId) ?? {
      productId: line.productId,
      quantity: 0,
      revenueCents: 0,
    }
    total.quantity += line.quantity
    total.revenueCents += line.quantity * line.unitPriceCents
    totals.set(line.productId, total)
  }
  return [...totals.values()].toSorted((a, b) => b.quantity - a.quantity).slice(0, limit)
}

function sum<T>(items: T[], value: (item: T) => number) {
  return items.reduce((total, item) => total + value(item), 0)
}

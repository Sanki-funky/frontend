import { describe, expect, it } from "vitest"

import type { Sale } from "@/api/types"
import { dayTotals, isSameDay, revenueByHour, topProducts } from "@/features/dashboard/lib/stats"

const ESPRESSO = "espresso"
const LATTE = "latte"

function sale(
  at: string,
  lines: [productId: string, quantity: number, unitPriceCents: number][],
): Sale {
  const saleLines = lines.map(([productId, quantity, unitPriceCents]) => ({
    productId,
    quantity,
    unitPriceCents,
    recipeVersion: 1,
  }))
  return {
    id: at,
    locationId: "bar",
    lines: saleLines,
    totalCents: saleLines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0),
    createdAt: new Date(at).toISOString(),
  }
}

describe("isSameDay", () => {
  it("compares calendar days in local time", () => {
    expect(isSameDay(new Date(2026, 11, 17, 0, 1), new Date(2026, 11, 17, 23, 59))).toBe(true)
    expect(isSameDay(new Date(2026, 11, 17, 23, 59), new Date(2026, 11, 18, 0, 1))).toBe(false)
  })
})

describe("dayTotals", () => {
  it("adds up revenue, receipts and items", () => {
    const totals = dayTotals([
      sale("2026-12-17T08:00", [[ESPRESSO, 2, 180]]),
      sale("2026-12-17T09:00", [
        [LATTE, 1, 300],
        [ESPRESSO, 1, 180],
      ]),
    ])
    expect(totals).toEqual({ revenueCents: 840, salesCount: 2, itemsSold: 4, averageCents: 420 })
  })

  it("is all zeros without sales, not NaN", () => {
    expect(dayTotals([])).toEqual({ revenueCents: 0, salesCount: 0, itemsSold: 0, averageCents: 0 })
  })
})

describe("revenueByHour", () => {
  it("has a point for every hour from opening to now, including empty hours", () => {
    const now = new Date(2026, 11, 17, 10, 30)
    const points = revenueByHour([sale("2026-12-17T08:15", [[ESPRESSO, 1, 180]])], now)
    expect(points).toEqual([
      { hour: "07:00", revenue: 0 },
      { hour: "08:00", revenue: 1.8 },
      { hour: "09:00", revenue: 0 },
      { hour: "10:00", revenue: 0 },
    ])
  })

  it("starts earlier when there were sales before opening", () => {
    const now = new Date(2026, 11, 17, 8, 0)
    const points = revenueByHour([sale("2026-12-17T05:10", [[ESPRESSO, 1, 180]])], now)
    expect(points[0]).toEqual({ hour: "05:00", revenue: 1.8 })
    expect(points.at(-1)?.hour).toBe("08:00")
  })
})

describe("topProducts", () => {
  it("ranks products by quantity across sales", () => {
    const top = topProducts([
      sale("2026-12-17T08:00", [[LATTE, 1, 300]]),
      sale("2026-12-17T09:00", [
        [ESPRESSO, 2, 180],
        [LATTE, 2, 300],
      ]),
      sale("2026-12-17T10:00", [[ESPRESSO, 2, 180]]),
    ])
    expect(top).toEqual([
      { productId: ESPRESSO, quantity: 4, revenueCents: 720 },
      { productId: LATTE, quantity: 3, revenueCents: 900 },
    ])
  })

  it("keeps only the top few", () => {
    const sales = ["a", "b", "c"].map((id) => sale("2026-12-17T08:00", [[id, 1, 100]]))
    expect(topProducts(sales, 2)).toHaveLength(2)
  })
})

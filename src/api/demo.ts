// Sample data for VITE_DEMO_DATA=true, so the dashboard can be shown without
// running the services. Sales are generated for today, up to the current time.
import type { Ingredient, Product, Sale, StockLevel } from "@/api/types"

const LOCATION_ID = "00000000-0000-4000-8000-0000000000a1"
const createdAt = "2026-12-01T08:00:00Z"

const id = (prefix: string, n: number) =>
  `00000000-0000-4000-8000-${prefix}${String(n).padStart(12 - prefix.length, "0")}`

const ingredients: Ingredient[] = [
  ["Espresso beans", "g"],
  ["Whole milk", "ml"],
  ["Oat milk", "ml"],
  ["Sugar", "g"],
  ["Lemons", "pcs"],
  ["Tonic water", "ml"],
  ["Gin", "ml"],
  ["Croissants", "pcs"],
].map(([name, unit], i) => ({
  id: id("1", i + 1),
  name,
  unit: unit as Ingredient["unit"],
  createdAt,
}))

const stock: StockLevel[] = [3400, 7800, 900, 2100, 4, 6500, 450, 0].map((quantity, i) => ({
  ingredientId: ingredients[i].id,
  quantity,
  updatedAt: new Date().toISOString(),
}))

const products: Product[] = [
  ["Espresso", 180],
  ["Cappuccino", 260],
  ["Caffè latte", 300],
  ["Homemade lemonade", 320],
  ["Gin & tonic", 750],
  ["Croissant", 220],
].map(([name, priceCents], i) => ({
  id: id("2", i + 1),
  name: name as string,
  priceCents: priceCents as number,
  createdAt,
}))

// A small seeded random generator, so the numbers don't jump on every reload.
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function todaysSales(): Sale[] {
  const now = new Date()
  const open = new Date(now)
  open.setHours(now.getHours() >= 9 ? 7 : 0, 0, 0, 0)
  const next = random(now.getFullYear() * 1000 + now.getMonth() * 40 + now.getDate())
  // Popular products come up more often.
  const weights = [5, 7, 4, 2, 2, 3]
  const pick = () => {
    let roll = next() * weights.reduce((a, b) => a + b, 0)
    return products[weights.findIndex((w) => (roll -= w) < 0)]
  }

  const count = Math.max(3, Math.round(((now.getTime() - open.getTime()) / 3_600_000) * 6))
  const sales: Sale[] = []
  for (let i = 0; i < count; i++) {
    const at = new Date(open.getTime() + next() * (now.getTime() - open.getTime()))
    const lines = new Map<string, { product: Product; quantity: number }>()
    const lineCount = 1 + Math.floor(next() * 3)
    for (let l = 0; l < lineCount; l++) {
      const product = pick()
      const line = lines.get(product.id) ?? { product, quantity: 0 }
      line.quantity += next() < 0.8 ? 1 : 2
      lines.set(product.id, line)
    }
    const saleLines = [...lines.values()].map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
      unitPriceCents: product.priceCents,
      recipeVersion: 1,
    }))
    sales.push({
      id: id("3", i + 1),
      locationId: LOCATION_ID,
      lines: saleLines,
      totalCents: saleLines.reduce((sum, line) => sum + line.quantity * line.unitPriceCents, 0),
      createdAt: at.toISOString(),
    })
  }
  return sales.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// A short pause, so loading states are visible like with a real request.
const later = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 400))

export const demoApi = {
  listIngredients: () => later(ingredients),
  listProducts: () => later(products),
  listSales: () => later(todaysSales()),
  listStock: () => later(stock),
}

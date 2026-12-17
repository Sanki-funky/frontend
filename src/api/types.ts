// Shapes returned by the services' REST APIs.

export type Unit = "g" | "ml" | "pcs"

export interface Ingredient {
  id: string
  name: string
  unit: Unit
  createdAt: string
}

export interface Product {
  id: string
  name: string
  priceCents: number
  createdAt: string
}

export interface SaleLine {
  productId: string
  quantity: number
  unitPriceCents: number
  recipeVersion: number
}

export interface Sale {
  id: string
  locationId: string
  lines: SaleLine[]
  totalCents: number
  createdAt: string
}

export interface StockLevel {
  ingredientId: string
  quantity: number
  updatedAt: string
}

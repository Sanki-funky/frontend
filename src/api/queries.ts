import { queryOptions } from "@tanstack/react-query"

import { api } from "@/api"
import { env } from "@/config/env"

// Query definitions shared by every page, so a key always means the same data.

export const productsQuery = queryOptions({
  queryKey: ["catalog", "products"],
  queryFn: api.listProducts,
  staleTime: 5 * 60_000,
})

export const ingredientsQuery = queryOptions({
  queryKey: ["catalog", "ingredients"],
  queryFn: api.listIngredients,
  staleTime: 5 * 60_000,
})

export const salesQuery = queryOptions({
  queryKey: ["sales"],
  queryFn: api.listSales,
  refetchInterval: 60_000,
})

export const stockQuery = queryOptions({
  queryKey: ["inventory", "stock", env.locationId],
  queryFn: () => {
    if (!env.locationId && !env.demo) {
      throw new Error("Set VITE_LOCATION_ID in .env.local to see stock levels.")
    }
    return api.listStock(env.locationId)
  },
  refetchInterval: 60_000,
})

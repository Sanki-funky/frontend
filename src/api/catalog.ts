import { getJson, type List } from "@/api/http"
import type { Ingredient, Product } from "@/api/types"

export const catalogApi = {
  listIngredients: () => getJson<List<Ingredient>>("catalog", "/ingredients").then((r) => r.items),
  listProducts: () => getJson<List<Product>>("catalog", "/products").then((r) => r.items),
}

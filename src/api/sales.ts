import { getJson, type List } from "@/api/http"
import type { Sale } from "@/api/types"

/** The most sales sales-service returns in one request. */
export const MAX_SALES_PER_REQUEST = 100

export const salesApi = {
  /** The newest sales first. */
  listSales: () =>
    getJson<List<Sale>>("sales", `/sales?limit=${MAX_SALES_PER_REQUEST}`).then((r) => r.items),
}

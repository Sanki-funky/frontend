import { getJson, type List } from "@/api/http"
import type { StockLevel } from "@/api/types"

export const inventoryApi = {
  listStock: (locationId: string) =>
    getJson<List<StockLevel>>(
      "inventory",
      `/stock?locationId=${encodeURIComponent(locationId)}`,
    ).then((r) => r.items),
}

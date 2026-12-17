import { catalogApi } from "@/api/catalog"
import { demoApi } from "@/api/demo"
import { inventoryApi } from "@/api/inventory"
import { salesApi } from "@/api/sales"
import { env } from "@/config/env"

const liveApi = { ...catalogApi, ...salesApi, ...inventoryApi }

export type Api = typeof liveApi

/** The services' API, or sample data with the same shape in demo mode. */
export const api: Api = env.demo ? demoApi : liveApi

export { ApiError } from "@/api/http"
export type * from "@/api/types"

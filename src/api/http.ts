import { env } from "@/config/env"

export type Service = "catalog" | "sales" | "inventory"

/** A failed request, with a message that is safe to show the user. */
export class ApiError extends Error {
  readonly service: Service
  readonly status?: number

  constructor(service: Service, message: string, status?: number) {
    super(message)
    this.name = "ApiError"
    this.service = service
    this.status = status
  }
}

/** The list envelope every service uses: an object, so fields can be added later. */
export interface List<T> {
  items: T[]
}

/** RFC 9457 problem details, the error format of every service. */
interface Problem {
  title?: string
  status?: number
  detail?: string
}

/**
 * GETs JSON from a service. Every service sits behind /api/<service>: in
 * development Vite forwards it (see vite.config.ts), in the cluster the gateway
 * does.
 */
export async function getJson<T>(service: Service, path: string): Promise<T> {
  if (!env.tenantId) {
    throw new ApiError(
      service,
      "Set VITE_TENANT_ID in .env.local, or VITE_DEMO_DATA=true to use sample data.",
    )
  }

  let response: Response
  try {
    response = await fetch(`/api/${service}${path}`, {
      headers: { Accept: "application/json", "X-Tenant-ID": env.tenantId },
    })
  } catch {
    throw new ApiError(service, `Couldn't reach ${service}-service. Is it running?`)
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as Problem | null
    const message =
      problem?.detail || problem?.title || `${service}-service returned ${response.status}`
    throw new ApiError(service, message, response.status)
  }
  return (await response.json()) as T
}

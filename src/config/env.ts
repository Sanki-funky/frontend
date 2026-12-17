// Settings read from the environment at build time (see .env.example).
// Until Keycloak and tenant-service exist, the tenant and location are fixed
// per environment.
export const env = {
  /** Serve built-in sample data instead of calling the services. */
  demo: import.meta.env.VITE_DEMO_DATA === "true",
  tenantId: import.meta.env.VITE_TENANT_ID?.trim() ?? "",
  locationId: import.meta.env.VITE_LOCATION_ID?.trim() ?? "",
} as const

import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type ProxyOptions } from "vite"

// In development, /api/<service>/... goes to that service on its default port,
// with the /api/<service> prefix removed. The services don't send CORS headers,
// so the browser must call them through this same origin.
function service(port: number, prefix: string): ProxyOptions {
  return {
    target: `http://localhost:${port}`,
    rewrite: (p) => p.slice(prefix.length) || "/",
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: {
    proxy: {
      "/api/catalog": service(8080, "/api/catalog"),
      "/api/tenant": service(8081, "/api/tenant"),
      "/api/sales": service(8082, "/api/sales"),
      "/api/inventory": service(8083, "/api/inventory"),
    },
  },
})

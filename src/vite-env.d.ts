/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TENANT_ID?: string
  readonly VITE_LOCATION_ID?: string
  readonly VITE_DEMO_DATA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_WHATSAPP_APP_ID?: string
  readonly VITE_WHATSAPP_EMBEDDED_SIGNUP_CONFIG_ID?: string
  readonly VITE_WHATSAPP_GRAPH_API_VERSION?: string
  readonly VITE_SENTRY_DSN?: string
  readonly VITE_STATUS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

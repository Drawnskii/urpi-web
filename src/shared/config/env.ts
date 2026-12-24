export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
  // Public, as Meta's SDK needs them in the browser: the app and its Embedded Signup configuration
  whatsappAppId: import.meta.env.VITE_WHATSAPP_APP_ID,
  whatsappEmbeddedSignupConfigId: import.meta.env.VITE_WHATSAPP_EMBEDDED_SIGNUP_CONFIG_ID,
  whatsappGraphApiVersion: import.meta.env.VITE_WHATSAPP_GRAPH_API_VERSION ?? 'v25.0',
  // Where errors are reported (Sentry's DSN, public) and the status page: empty, neither
  sentryDsn: import.meta.env.VITE_SENTRY_DSN,
  statusUrl: import.meta.env.VITE_STATUS_URL,
} as const

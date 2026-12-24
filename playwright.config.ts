import { defineConfig, type PlaywrightTestConfig } from '@playwright/test'

import { deployed, settings, TEMPLATE } from './e2e/settings.ts'

const API_PORT = new URL(settings.apiUrl).port
const WEB_PORT = new URL(settings.baseUrl).port
const PYTHON = process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
const DUMMY = 'e2e'

// The local stack: urpi-api (next to this repository, set up as its README says) with its own database, and this
// app's dev server over it. Both on ports of their own, so the ones you have running are left alone
const stack: PlaywrightTestConfig['webServer'] = [
  {
    command: `${PYTHON} -m tests.e2e.stack`,
    cwd: '../urpi-api',
    url: `${settings.apiUrl}/health`,
    env: {
      E2E_API_PORT: API_PORT,
      E2E_OWNER_EMAIL: settings.ownerEmail,
      E2E_PHONE_NUMBER_ID: settings.phoneNumberId,
      E2E_TEMPLATE: TEMPLATE.name,
      E2E_TEMPLATE_BODY: TEMPLATE.body,
      DB_NAME: 'urpi_e2e_test',
      DB_ECHO: 'false',
      AUTH_FRONTEND_URL: settings.baseUrl,
      AUTH_REDIRECT_URI: `${settings.baseUrl}/api/auth/callback`,
      AUTH_COOKIE_SECURE: 'false',
      WHATSAPP_APP_SECRET: settings.appSecret,
      WHATSAPP_GRAPH_API_BASE_URL: `${settings.apiUrl}/e2e/graph`,
      // Whatever the API's .env holds, no outside service is reached
      WORKOS_API_KEY: DUMMY,
      WORKOS_CLIENT_ID: DUMMY,
      GEMINI_API_KEY: DUMMY,
      JEV_API_KEY: DUMMY,
      R2_ACCOUNT_ID: DUMMY,
      R2_ACCESS_KEY_ID: DUMMY,
      R2_SECRET_ACCESS_KEY: DUMMY,
      R2_MEDIA_BUCKET: DUMMY,
      PAYPHONE_TOKEN: '',
      BREVO_API_KEY: '',
      EMAIL_SMTP_HOST: '',
      SENTRY_DSN: '',
    },
  },
  {
    command: `pnpm exec vite --mode e2e --port ${WEB_PORT} --strictPort`,
    url: settings.baseUrl,
    env: { API_PROXY_TARGET: settings.apiUrl },
  },
]

export default defineConfig({
  testDir: 'e2e',
  workers: 1, // one stack, one database
  reporter: 'list',
  use: { baseURL: settings.baseUrl, trace: 'retain-on-failure' },
  webServer: deployed ? undefined : stack,
})

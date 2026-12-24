// What the smoke test runs against: this machine's own stack, with WorkOS and Meta faked, or with E2E_BASE_URL a
// deployed one (staging: urpi-api's deploy/README.md says what it needs there)
const env = process.env

export const deployed = Boolean(env.E2E_BASE_URL)

// Every one must be given for a deployed environment; the defaults are the local stack's
function setting(name: string, local: string) {
  const value = env[name]
  if (value) return value
  if (deployed) throw new Error(`set ${name} to test a deployed environment`)
  return local
}

export const settings = {
  baseUrl: env.E2E_BASE_URL || 'http://localhost:5180',
  apiUrl: setting('E2E_API_URL', 'http://127.0.0.1:8010'),
  // Owns the business with a connected number; its client is the one who writes
  ownerEmail: setting('E2E_OWNER_EMAIL', 'owner@e2e.test'),
  ownerPassword: setting('E2E_OWNER_PASSWORD', ''), // the local sign-in asks for none
  // Has no business: each run creates one and deletes it
  newOwnerEmail: setting('E2E_NEW_OWNER_EMAIL', `new-${Date.now()}@e2e.test`),
  newOwnerPassword: setting('E2E_NEW_OWNER_PASSWORD', ''),
  appSecret: setting('E2E_APP_SECRET', 'e2e-app-secret'), // Meta's, to sign the client's webhook
  phoneNumberId: setting('E2E_PHONE_NUMBER_ID', '106540352242922'),
  clientPhone: setting('E2E_CLIENT_PHONE', '593999999999'), // on staging, one the test number may write to
}

// The approved template of the owner's business, which staging needs too
export const TEMPLATE = { name: 'order_ready', body: 'Your order is ready for pickup.' }

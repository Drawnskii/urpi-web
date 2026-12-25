// The path the money depends on (MVP 13.5): a new owner gets in and sets up a business; a client writes, the team
// replies and sends a template. The app is read in Spanish, what a new account reads; the sign-in page isn't ours
import { createHmac } from 'node:crypto'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { deployed, settings, TEMPLATE } from './settings.ts'

const CLIENT_NAME = 'Smoke Client'
const SENT = /^(Enviado|Entregado|Leído)$/

// The local sign-in asks only for an email; WorkOS's asks for the password next
async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Continue' }).click()
  if (!password) return
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

// What Meta sends when a client writes, signed as Meta signs it
async function clientWrites(request: APIRequestContext, text: string) {
  const from = settings.clientPhone
  const value = {
    messaging_product: 'whatsapp',
    metadata: { phone_number_id: settings.phoneNumberId },
    contacts: [{ wa_id: from, profile: { name: CLIENT_NAME } }],
    messages: [
      { from, id: `wamid.e2e.${Date.now()}`, timestamp: String(Math.floor(Date.now() / 1000)), type: 'text', text: { body: text } },
    ],
  }
  const data = JSON.stringify({
    object: 'whatsapp_business_account',
    entry: [{ id: 'waba', changes: [{ field: 'messages', value }] }],
  })
  const signature = createHmac('sha256', settings.appSecret).update(data).digest('hex')
  const response = await request.post(`${settings.apiUrl}/webhooks/whatsapp`, {
    data,
    headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': `sha256=${signature}` },
  })
  expect(response.status()).toBe(200)
}

// A message of the open conversation: the chat list repeats the last one, in a list of its own
function bubble(page: Page, text: string) {
  return page.locator('ol li:not(:has(li))').filter({ hasText: text }).last()
}

test('a new owner signs in, creates a business and is shown what comes next', async ({ page }) => {
  const name = `Smoke ${Date.now()}`
  await page.goto('/dashboard')
  await signIn(page, settings.newOwnerEmail, settings.newOwnerPassword)

  await page.getByLabel('Nombre del negocio').fill(name)
  await page.getByRole('group', { name: 'Tipo de negocio' }).locator('label').first().click()
  await page.getByRole('button', { name: 'Crear' }).click()

  await expect(page.getByRole('heading', { name: 'Pon tu agente a responder' })).toBeVisible()

  // The calendar is a library's: it has crashed on what it was handed while every other test passed
  await page.goto('/calendar?view=list')
  await expect(page.getByText('Nada esta semana')).toBeVisible()

  // Left as it was found, for the next run
  await page.goto('/business')
  await page.getByRole('button', { name: 'Eliminar negocio' }).click()
  const confirm = page.getByRole('alertdialog')
  await confirm.getByLabel(`Escribe ${name} para confirmar`).fill(name)
  await confirm.getByRole('button', { name: 'Eliminar negocio' }).click()
  await expect(page).toHaveURL(/\/onboarding$/)
})

test('a client writes, and the team replies and sends a template', async ({ page, request }) => {
  const question = `Is my order ready? ${Date.now()}`
  const answer = `Yes, come by. ${Date.now()}`
  await clientWrites(request, question)

  await page.goto('/chats')
  await signIn(page, settings.ownerEmail, settings.ownerPassword)
  await page.getByRole('link', { name: CLIENT_NAME }).click()
  await expect(bubble(page, question)).toBeVisible()

  await page.getByRole('textbox', { name: 'Mensaje' }).fill(answer)
  await page.getByRole('button', { name: 'Enviar mensaje' }).click()
  await expect(bubble(page, answer)).toBeVisible()
  // On a deployed one Meta refuses it: a webhook we signed ourselves opens no window at Meta
  if (!deployed) await expect(bubble(page, answer).getByText(SENT)).toBeAttached()

  await page.getByRole('button', { name: 'Plantilla', exact: true }).click() // the window is open: the client just wrote
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: TEMPLATE.name }).click()
  await dialog.getByRole('button', { name: 'Enviar plantilla' }).click()
  await expect(bubble(page, TEMPLATE.body).getByText(SENT)).toBeAttached()
})

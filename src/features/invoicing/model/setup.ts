import type { DocumentType, Environment, PaymentForm } from './invoicing'

// Mirrors IssuerBody: Urpi as the SRI knows it
export interface Issuer {
  ruc: string
  business_name: string
  trade_name: string
  address: string // dirección matriz
  branch_address: string // the establishment's
  accounting_required: boolean
  rimpe: boolean
  special_taxpayer: string // the resolutions' numbers: an empty one isn't printed
  withholding_agent: string
  large_taxpayer: string
}

interface Series {
  environment: Environment
  document_type: DocumentType
  establishment: string
  emission_point: string
  first_number: number
}

// Mirrors InvoicingSetupIn
export interface SetupInput {
  issuer: Issuer
  iva_rate: number
  line_description: string
  payment_form: PaymentForm
  extra_fields: Record<string, string>
  auto_invoice: boolean
  auto_email: boolean
  series: Series[]
}

// Mirrors InvoicingSetupOut. The certificate itself and its password never come back
export interface Setup extends SetupInput {
  series: (Series & { used: boolean })[] // used: its first number can no longer change
  environment: Environment
  production_since: string | null
  certificate_owner: string | null
  certificate_expires_at: string | null
  problems: ('ISSUER' | 'CERTIFICATE' | 'CERTIFICATE_EXPIRED')[]
  tested: boolean // the SRI's test service authorized an invoice signed with this certificate
}

export const MAX_EXTRA_FIELDS = 10

export interface ExtraField {
  key: string
  name: string
  value: string
}

// The form's state: numbers as typed, the extra fields as rows
export interface SetupDraft extends Omit<SetupInput, 'iva_rate' | 'extra_fields' | 'series'> {
  iva_rate: string
  extra_fields: ExtraField[]
  series: (Omit<Series, 'first_number'> & { first_number: string })[]
}

export function newExtraField(name = '', value = ''): ExtraField {
  return { key: crypto.randomUUID(), name, value }
}

export function setupDraft(setup: Setup): SetupDraft {
  const { issuer, iva_rate, line_description, payment_form, extra_fields, auto_invoice, auto_email, series } = setup
  return {
    issuer,
    iva_rate: String(iva_rate),
    line_description,
    payment_form,
    extra_fields: Object.entries(extra_fields).map(([name, value]) => newExtraField(name, value)),
    auto_invoice,
    auto_email,
    series: series.map((one) => ({ ...one, first_number: String(one.first_number) })),
  }
}

// What the backend would turn down without saying which field
export function checkSetup({ series, extra_fields }: SetupDraft) {
  const code = /^\d{3}$/
  if (series.some((one) => !code.test(one.establishment) || !code.test(one.emission_point))) {
    return 'Establishment and emission point are three digits, like 001'
  }
  if (series.some((one) => !/^[1-9]\d{0,8}$/.test(one.first_number))) return 'A first number is 1 to 999999999'
  const names = extra_fields.map(({ name }) => name.trim())
  if (extra_fields.some(({ name, value }) => !name.trim() || !value.trim())) return 'An extra field needs a name and a value'
  if (new Set(names).size < names.length) return 'Two extra fields have the same name'
  return undefined
}

export function setupInput({ iva_rate, extra_fields, series, ...draft }: SetupDraft): SetupInput {
  return {
    ...draft,
    iva_rate: Number(iva_rate),
    extra_fields: Object.fromEntries(extra_fields.map(({ name, value }) => [name.trim(), value.trim()])),
    series: series.map(({ environment, document_type, establishment, emission_point, first_number }) => ({
      environment,
      document_type,
      establishment,
      emission_point,
      first_number: Number(first_number),
    })),
  }
}

// What production needs, done or not
export function readiness({ problems, tested }: Pick<Setup, 'problems' | 'tested'>) {
  return [
    { label: 'Issuer data', isDone: !problems.includes('ISSUER') },
    { label: 'Signing certificate, in date', isDone: !problems.some((problem) => problem.startsWith('CERTIFICATE')) },
    { label: 'A test invoice authorized by the SRI', isDone: tested },
  ]
}

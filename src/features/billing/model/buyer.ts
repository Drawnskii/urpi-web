import { t } from '@/shared/i18n'

export type BuyerIdType = 'RUC' | 'CEDULA' | 'PASSPORT' | 'FINAL_CONSUMER'

// Mirrors BillingDetailsIn / BillingDetailsOut: who an invoice is made out to. FINAL_CONSUMER: nothing but the email
export interface BillingDetails {
  id_type: BuyerIdType
  identification: string
  name: string
  address: string | null
  email: string | null
}

export const BUYER_ID_TYPES: Record<BuyerIdType, string> = {
  RUC: 'RUC',
  CEDULA: 'Cédula',
  PASSPORT: t('Passport'),
  FINAL_CONSUMER: t('Consumidor final'),
}

export const emptyBuyer: BillingDetails = { id_type: 'RUC', identification: '', name: '', address: null, email: null }

export type BuyerErrors = Partial<Record<'identification' | 'name' | 'email', string>>

const NUMBERS = {
  RUC: { pattern: /^\d{10}(?!000)\d{3}$/, takes: t('The 13 digits of the RUC') },
  CEDULA: { pattern: /^\d{10}$/, takes: t('The 10 digits of the cédula') },
  PASSPORT: { pattern: /^[A-Za-z0-9]{3,20}$/, takes: t('3 to 20 letters and digits') },
}

// The shape of what is typed; the backend also checks a cédula's check digit
export function checkBuyer({ id_type, identification, name, email }: BillingDetails): BuyerErrors {
  const errors: BuyerErrors = {}
  if (email?.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = t('Not an email address')
  if (id_type === 'FINAL_CONSUMER') return errors
  const { pattern, takes } = NUMBERS[id_type]
  if (!pattern.test(identification.trim())) errors.identification = takes
  if (!name.trim()) errors.name = t('Required')
  return errors
}

// As it is sent: no spaces around, nothing for what was left empty
export function buyerInput({ id_type, identification, name, address, email }: BillingDetails): BillingDetails {
  const isFinalConsumer = id_type === 'FINAL_CONSUMER'
  return {
    id_type,
    identification: isFinalConsumer ? '' : identification.trim(),
    name: isFinalConsumer ? '' : name.trim(),
    address: (!isFinalConsumer && address?.trim()) || null,
    email: email?.trim() || null,
  }
}

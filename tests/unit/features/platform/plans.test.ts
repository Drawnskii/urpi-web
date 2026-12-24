import { describe, expect, it } from 'vitest'

import { copyDraft, isPlanCode, moveWarnings, planDraft, planFields, type AdminPlan } from '@/features/platform/model/plans'

const CRM: AdminPlan = {
  code: 'crm',
  name: 'Urpi CRM',
  price: '40.00',
  currency: 'USD',
  period_months: 1,
  setup_price: '10.00',
  messages_per_month: 2000,
  seats: 10,
  modules: ['ORDERS', 'CRM'],
  requires_meta_card: true,
  featured: true,
  contact_only: false,
  coming_soon: false,
  ai_budget_usd: '20.00',
  on_sale: true,
  businesses: 2,
}

describe('the plan form', () => {
  it('says what an unchanged plan says', () => {
    const fields = planFields(planDraft(CRM))

    expect(CRM).toMatchObject(fields as object)
    expect(Object.keys(fields)).toHaveLength(12)
  })

  it('takes a comma as the decimal point', () => {
    expect(planFields({ ...planDraft(CRM), price: ' 39,50 ' })).toMatchObject({ price: '39.50' })
  })

  it.each([
    { name: ' ' },
    { price: 'free' },
    { setup_price: '' },
    { messages_per_month: '0' },
    { seats: '2.5' },
    { ai_budget_usd: '0' },
  ])('says what is wrong with %o', (wrong) => {
    expect(planFields({ ...planDraft(CRM), ...wrong })).toEqual(expect.any(String))
  })

  it('copies a plan off sale, not featured and without its code', () => {
    expect(copyDraft(CRM)).toMatchObject({ code: '', featured: false, on_sale: false, name: 'Urpi CRM' })
  })

  it('copies a plan sold by contact as one with a price to agree', () => {
    expect(copyDraft({ ...CRM, contact_only: true, coming_soon: true })).toMatchObject({
      contact_only: false,
      coming_soon: false,
    })
  })

  it('takes a code of small letters, numbers and dashes', () => {
    expect(isPlanCode('crm-2')).toBe(true)
    expect(isPlanCode('CRM')).toBe(false)
    expect(isPlanCode('-crm')).toBe(false)
  })
})

describe('what staff are told before moving a business', () => {
  it('warns of more people than the plan allows and of a missing card', () => {
    expect(moveWarnings(CRM, 12, false)).toHaveLength(2)
    expect(moveWarnings(CRM, 10, true)).toEqual([])
    expect(moveWarnings({ ...CRM, requires_meta_card: false }, 3, false)).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'

import { DEAL_TITLE_MAX_LENGTH } from '@/features/deals/model/deal'
import { draftOf, emptyDraft, hasErrors, inputOf, normalizeAmount, validateDraft } from '@/features/deals/model/deal-form'
import { deal } from '@tests/fakes/deals'

describe('the deal form', () => {
  it('starts empty, in dollars', () => {
    expect(emptyDraft).toEqual({ title: '', value: '', currency: 'USD', owner_member_id: '', expected_close_date: '' })
  })

  it('takes its fields from a deal', () => {
    const draft = draftOf(deal('a', 'new', { value: '120.50', currency: 'EUR', owner_member_id: 'm', expected_close_date: '2026-12-01' }))

    expect(draft).toEqual({ title: 'Deal a', value: '120.50', currency: 'EUR', owner_member_id: 'm', expected_close_date: '2026-12-01' })
    expect(draftOf(deal('b', 'new'))).toMatchObject({ value: '', currency: 'USD', owner_member_id: '', expected_close_date: '' })
  })

  it('sends what the backend takes: no value takes its currency with it', () => {
    expect(inputOf({ title: ' Cake ', value: ' 12,5 ', currency: 'usd', owner_member_id: 'm', expected_close_date: '2026-12-01' })).toEqual({
      title: 'Cake',
      value: '12.5',
      currency: 'USD',
      owner_member_id: 'm',
      expected_close_date: '2026-12-01',
    })
    expect(inputOf({ ...emptyDraft, title: 'Cake' })).toEqual({
      title: 'Cake',
      value: null,
      currency: null,
      owner_member_id: null,
      expected_close_date: null,
    })
  })

  it('reads a comma as the decimal point', () => {
    expect(normalizeAmount(' 3,50 ')).toBe('3.50')
  })

  it('needs a title of the backend’s length', () => {
    expect(validateDraft({ ...emptyDraft, title: '  ' }).title).toBe('Required')
    expect(validateDraft({ ...emptyDraft, title: 'x'.repeat(DEAL_TITLE_MAX_LENGTH + 1) }).title).toMatch(/characters at most/)
    expect(hasErrors(validateDraft({ ...emptyDraft, title: 'Cake' }))).toBe(false)
  })

  it('takes an amount with up to two decimals and a three-letter currency', () => {
    expect(validateDraft({ ...emptyDraft, title: 'a', value: '12,50' })).toEqual({})
    expect(validateDraft({ ...emptyDraft, title: 'a', value: '12.505' }).value).toBeDefined()
    expect(validateDraft({ ...emptyDraft, title: 'a', value: 'lots' }).value).toBeDefined()
    expect(validateDraft({ ...emptyDraft, title: 'a', value: '5', currency: 'US' }).currency).toBeDefined()
  })

  it('does not look at the currency when there is no value', () => {
    expect(validateDraft({ ...emptyDraft, title: 'a', currency: '' })).toEqual({})
  })
})

import { describe, expect, it } from 'vitest'

import { PROFILE_FIELDS, profileMaxLength, type BusinessProfile } from '@/features/knowledge/model/knowledge'
import { profileChanges, profileDraftOf } from '@/features/knowledge/model/profile-form'

const profile: BusinessProfile = {
  description: 'Panadería de barrio',
  address: null,
  address_reference: null,
  city: 'Quito',
  phone: null,
  email: null,
  website: null,
  payment_methods: null,
  delivery_info: null,
  policies: null,
  extra: null,
}

describe('the profile form', () => {
  it('holds every field as text, empty for none', () => {
    const draft = profileDraftOf(profile)

    expect(Object.keys(draft)).toEqual([...PROFILE_FIELDS])
    expect(draft.city).toBe('Quito')
    expect(draft.phone).toBe('')
  })

  it('sends nothing when nothing changed, not even a blank over a missing field', () => {
    expect(profileChanges(profile, { ...profileDraftOf(profile), phone: '   ' })).toEqual({})
  })

  it('sends only what changed, trimmed, and null for a field emptied', () => {
    const draft = { ...profileDraftOf(profile), city: ' Cuenca ', description: '', phone: '0999' }

    expect(profileChanges(profile, draft)).toEqual({ city: 'Cuenca', description: null, phone: '0999' })
  })

  it('knows how long each field may be', () => {
    expect([profileMaxLength('city'), profileMaxLength('phone'), profileMaxLength('email'), profileMaxLength('description')]).toEqual([
      100, 50, 255, 5000,
    ])
  })
})

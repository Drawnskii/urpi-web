import { afterEach, describe, expect, it } from 'vitest'

import { ApiError, fieldErrorsFrom } from '@/shared/api/api-error'
import { setLanguage } from '@/shared/i18n'

const taken = { detail: '2026-10-09 10:00 is not free', error: 'SlotNotAvailableError' }
const invalid = { detail: [{ loc: ['body', 'name'], msg: 'Field required', type: 'missing' }] }

afterEach(() => setLanguage('en'))

describe('ApiError', () => {
  it('reads as the backend wrote it in English', () => {
    expect(new ApiError(409, taken).message).toBe('2026-10-09 10:00 is not free')
    expect(fieldErrorsFrom(new ApiError(422, invalid))).toEqual({ name: 'Field required' })
  })

  it('reads by its code in Spanish, else by its status', () => {
    setLanguage('es')

    expect(new ApiError(409, taken).message).toBe('Ese horario ya no está libre.')
    expect(new ApiError(404, { detail: 'x', error: 'ChatNotFoundError' }).message).toBe(
      'Eso ya no existe. Actualiza la página.',
    )
    expect(new ApiError(500, undefined).message).toBe('La solicitud falló con estado 500')
    expect(fieldErrorsFrom(new ApiError(422, invalid))).toEqual({ name: 'Revisa este campo.' })
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'

import { followLanguage, setLanguage, t, tn } from '@/shared/i18n'

afterEach(() => {
  setLanguage('en')
  vi.unstubAllGlobals()
})

describe('t', () => {
  it('says a message in the current language, with its values', () => {
    expect(t('Request failed with status {status}', { status: 500 })).toBe('Request failed with status 500')
    setLanguage('es')
    expect(t('Save')).toBe('Guardar')
  })

  it('picks the singular or the plural, writing the count', () => {
    expect(tn(1, '{count} day', '{count} days')).toBe('1 day')
    setLanguage('es')
    expect(tn(3, '{count} day', '{count} days')).toBe('3 días')
  })
})

describe('followLanguage', () => {
  function browser(stored: Map<string, string>) {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    })
    return reload
  }

  it('reloads in the saved language when it differs', () => {
    const stored = new Map<string, string>()
    const reload = browser(stored)

    expect(followLanguage('es')).toBe(true)
    expect(stored.get('urpi-language')).toBe('es')
    expect(reload).toHaveBeenCalledOnce()
  })

  it('stays when the page already reads in it', () => {
    const reload = browser(new Map())

    expect(followLanguage('en')).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })

  it('stays when the browser can’t remember it, so it doesn’t reload forever', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })

    expect(followLanguage('es')).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })
})

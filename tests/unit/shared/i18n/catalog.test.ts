import { describe, expect, it } from 'vitest'

const areas = Object.entries(
  import.meta.glob<Record<string, string>>(['@/shared/i18n/es/*.ts', '!@/shared/i18n/es/index.ts'], {
    eager: true,
    import: 'default',
  }),
)
const entries = areas.flatMap(([, messages]) => Object.entries(messages))
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort()

describe('the Spanish catalog', () => {
  // es/index.ts spreads the areas together: a message in two of them would silently lose one wording
  it('says each message in one area only', () => {
    const messages = entries.map(([english]) => english)

    expect(messages.filter((message, index) => messages.indexOf(message) !== index)).toEqual([])
  })

  it('keeps the placeholders of each message', () => {
    const lost = entries.filter(
      ([english, spanish]) => String(placeholders(english.replace(/##.*$/, ''))) !== String(placeholders(spanish)),
    )

    expect(lost).toEqual([])
  })
})

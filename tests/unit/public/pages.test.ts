import { describe, expect, it } from 'vitest'

import { documentOf } from '@/public/document'
import { stripDraftComment } from '@/public/legal'
import { filesOf, homeUrl, legalUrl } from '@/public/pages'
import { renderNotFound, renderPages } from '@/public/render'

const template = '<!doctype html>\n<html lang="es">\n<head>\n<!--head-->\n</head>\n<body>\n<!--body-->\n</body>\n</html>'

describe('the public addresses', () => {
  // Meta's app settings and its review point to these: they never move
  it('keeps every address as it has always been', () => {
    expect(homeUrl('es')).toBe('/')
    expect(homeUrl('en')).toBe('/en')
    expect(['privacy', 'terms', 'data-deletion'].map((slug) => legalUrl('es', slug as 'privacy'))).toEqual([
      '/privacy',
      '/terms',
      '/data-deletion',
    ])
    expect(legalUrl('en', 'data-deletion')).toBe('/en/data-deletion')
  })

  it('answers each address with both forms, so it loads on every host', () => {
    expect(filesOf('/')).toEqual(['index.html'])
    expect(filesOf('/privacy')).toEqual(['privacy.html', 'privacy/index.html'])
    expect(filesOf('/en')).toEqual(['en.html', 'en/index.html'])
    expect(filesOf('/en/terms')).toEqual(['en/terms.html', 'en/terms/index.html'])
  })
})

describe('the rendered pages', () => {
  const pages = renderPages()

  it('are the two homes and the three legal pages in both languages', () => {
    expect(pages.map((page) => page.url).sort()).toEqual(
      ['/', '/en', '/privacy', '/terms', '/data-deletion', '/en/privacy', '/en/terms', '/en/data-deletion'].sort(),
    )
  })

  it('name each other in the other language and carry no script', () => {
    for (const page of pages) {
      expect(page.alternates?.map((alternate) => alternate.lang)).toEqual(['es', 'en'])
      expect(page.html).not.toMatch(/<script|<style|\sstyle=/)
      expect(page.html).toContain('<main')
    }
    expect(renderNotFound().html).toContain('<main')
  })

  it('put the Markdown of the legal text in the page, tables in a box that scrolls', () => {
    const terms = pages.find((page) => page.url === '/terms')!
    expect(terms.title).toBe('Términos y condiciones de Urpi')
    expect(terms.html).toContain('<h2')
    expect(pages.find((page) => page.url === '/privacy')!.html).toContain('class="table-wrap"')
    expect(terms.html).not.toContain('Borrador')
  })
})

describe('a page in the template', () => {
  it('sets its language, head and body, and opts out of email obfuscation', () => {
    const html = documentOf(template, {
      url: '/en',
      lang: 'en',
      title: 'A & B',
      description: 'Say "hi"',
      alternates: [{ lang: 'es', url: '/' }],
      html: '<main>contact@urpi.app</main>',
    })

    expect(html).toContain('<html lang="en">')
    expect(html).toContain('<title>A &amp; B</title>')
    expect(html).toContain('content="Say &quot;hi&quot;"')
    expect(html).toContain('<link rel="canonical" href="https://urpi.app/en">')
    expect(html).toContain('<link rel="alternate" hreflang="es" href="https://urpi.app/">')
    expect(html).toContain('<!--email_off--><main>contact@urpi.app</main><!--email_on-->')
  })

  it('has no canonical when it answers no address of its own', () => {
    expect(documentOf(template, { lang: 'es', title: 'Urpi', html: '' })).not.toContain('canonical')
  })
})

describe('the draft comment of a legal source', () => {
  it('is its first line, removed before publishing', () => {
    expect(stripDraftComment('<!-- Borrador -->\r\n\r\n# Título\r\nTexto')).toBe('# Título\nTexto')
  })

  it('refuses a source without one, so no text goes out unmarked', () => {
    expect(() => stripDraftComment('# Título')).toThrow('expected a draft comment')
  })
})

// Checks dist-public/ against the rules of the public pages, after `pnpm build:public`. It names the URLs by hand
// on purpose: they are what Meta's app settings and review point to, so a change in the code can't move them.
// The text check strips the Markdown by hand instead of using the build's parser, so a parser that dropped or
// changed words would be caught
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist-public'
const LEGAL = {
  es: { privacy: '/privacy', terms: '/terms', 'data-deletion': '/data-deletion' },
  en: { privacy: '/en/privacy', terms: '/en/terms', 'data-deletion': '/en/data-deletion' },
}
const HOMES = {
  es: { url: '/', title: 'Urpi: atención al cliente por WhatsApp', words: ['Atención al cliente por WhatsApp para pequeños negocios.', 'Urpi es un producto independiente. Meta y WhatsApp no patrocinan ni respaldan Urpi.'] },
  en: { url: '/en', title: 'Urpi: WhatsApp customer service', words: ['WhatsApp customer service for small businesses.', 'Urpi is an independent product. Meta and WhatsApp do not sponsor or endorse Urpi.'] },
}
const CONTACT = 'contact@urpi.app'
const OTHER = { es: 'en', en: 'es' }

const failures = []
const check = (ok, url, message) => ok || failures.push(`${url}: ${message}`)
const filesOf = (url) => (url === '/' ? ['index.html'] : [`${url.slice(1)}.html`, `${url.slice(1)}/index.html`])
const read = (file) => readFileSync(join(DIST, file), 'utf8')

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" }

// Compared as one stream of characters without whitespace: a tag next to a period isn't a difference
function htmlText(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, '')
}

function markdownText(markdown) {
  return markdown
    .split('\n')
    .filter((line) => !/^\|[-|: ]+\|$/.test(line) && !/^---$/.test(line))
    .map((line) => (/^#{1,6} /.test(line) ? line.replace(/^#+ /, '') : line.replace(/^> ?/, '').replace(/^\s*[-*] /, '').replace(/^\s*\d+\. /, '')))
    .join('\n')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/(^|[\s(|])\*(?=\S)/g, '$1')
    .replace(/(\S)\*(?=$|[\s.,;:)|])/gm, '$1')
    .replace(/\|/g, '')
    .replace(/\s+/g, '')
}

// Each source's first line is its draft comment, which never gets published
function withoutDraftComment(markdown) {
  const [first, ...rest] = markdown.replace(/\r\n/g, '\n').split('\n')
  if (!/^<!--.*-->$/.test(first)) throw new Error(`expected a draft comment, found: ${first}`)
  return rest.join('\n').trimStart()
}

const pages = [
  ...Object.entries(LEGAL).flatMap(([lang, urls]) =>
    Object.entries(urls).map(([slug, url]) => ({ kind: 'legal', lang, slug, url, source: lang === 'es' ? `${slug}.md` : `en/${slug}.md` })),
  ),
  ...Object.entries(HOMES).map(([lang, home]) => ({ kind: 'home', lang, ...home })),
]
const internal = new Set(pages.map((page) => page.url))

// What every page must be, whatever it says
function checkPage(page, html) {
  const { url, lang } = page
  const head = html.match(/<head>([\s\S]*)<\/head>/)?.[1] ?? ''

  check(html.includes(`<html lang="${lang}">`), url, 'wrong lang')
  check(/<title>[^<]{5,}<\/title>/.test(head), url, 'no title')
  check(!/<script|<iframe|<style|\sstyle=|\son\w+=/i.test(html), url, 'has script or inline style')
  check(!/noindex|<!--(?!email_o(ff|n)-->)/i.test(html), url, 'noindex or a comment')
  check(head.includes(`href="https://urpi.app${url}"`), url, 'no canonical')
  for (const alternate of ['es', 'en']) {
    check(head.includes(`hreflang="${alternate}"`), url, `no hreflang ${alternate}`)
  }

  // Nothing is loaded from elsewhere: every stylesheet and icon is local, and exists
  for (const [, asset] of html.matchAll(/<link[^>]*rel="(?:stylesheet|icon)"[^>]*href="([^"]+)"/g)) {
    check(asset.startsWith('/') && existsSync(join(DIST, asset)), url, `bad asset ${asset}`)
    // The fonts the stylesheet names: a build that couldn't resolve one leaves its path in the file
    if (asset.endsWith('.css')) {
      for (const [face] of read(asset).matchAll(/@font-face\{[^}]*\}/g)) {
        for (const [, font] of face.matchAll(/url\(([^)]+)\)/g)) {
          check(font.startsWith('/assets/') && existsSync(join(DIST, font)), url, `bad font ${font.slice(0, 60)}`)
        }
      }
    }
  }
  check(!/WhatsApp logo|meta-logo/i.test(html), url, 'brand logo')
}

for (const page of pages) {
  const { url, lang, kind } = page
  const [first, ...copies] = filesOf(url)
  if (!existsSync(join(DIST, first))) {
    check(false, url, `no ${first}`)
    continue
  }
  const html = read(first)
  for (const copy of copies) check(existsSync(join(DIST, copy)) && read(copy) === html, url, `${copy} is not the same page`)
  checkPage(page, html)

  // The links: this language's three legal pages, the same page in the other language, the contact
  const foot = html.match(/<footer[^>]*>([\s\S]*)<\/footer>/)?.[1] ?? ''
  const twin = kind === 'legal' ? LEGAL[OTHER[lang]][page.slug] : HOMES[OTHER[lang]].url
  for (const href of [...Object.values(LEGAL[lang]), twin, `mailto:${CONTACT}`]) {
    check(foot.includes(`href="${href}"`), url, `footer lacks ${href}`)
  }

  if (kind === 'legal') {
    const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? ''
    const expected = markdownText(withoutDraftComment(readFileSync(join('content/legal', page.source), 'utf8')))
    const actual = htmlText(main)
    const at = [...expected].findIndex((char, index) => char !== actual[index])
    check(expected === actual, url, `text differs at ${at}: source "${expected.slice(Math.max(0, at - 20), at + 40)}" page "${actual.slice(Math.max(0, at - 20), at + 40)}"`)

    // Every urpi.app link in the text lands on a page of this site
    for (const [, href] of main.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('https://urpi.app')) check(internal.has(new URL(href).pathname), url, `link to no page: ${href}`)
    }
    console.log(`ok ${url.padEnd(20)} ${actual.length} chars  "${html.match(/<title>(.*)<\/title>/)?.[1]}"`)
  } else {
    const text = htmlText(html)
    check(html.includes(`<title>${HOMES[lang].title}</title>`), url, 'wrong title')
    for (const words of [...HOMES[lang].words, CONTACT]) {
      check(text.toLowerCase().includes(words.replace(/\s+/g, '').toLowerCase()), url, `lacks "${words}"`)
    }
    check(html.includes(`href="${HOMES[OTHER[lang]].url}"`), url, 'no link to the other language')
    console.log(`ok ${url.padEnd(20)} "${HOMES[lang].title}"`)
  }
}

// The bracketed placeholders stay as they are
for (const [file, placeholder] of [['terms.html', '[NOMBRE DEL NEGOCIO]'], ['en/terms.html', '[BUSINESS NAME]']]) {
  check(existsSync(join(DIST, file)) && read(file).includes(placeholder), `/${file}`, `lost ${placeholder}`)
}

// The page for every other address, and the host's headers
check(existsSync(join(DIST, '404.html')), '404.html', 'missing')
const headers = existsSync(join(DIST, '_headers')) ? read('_headers') : ''
for (const header of ['Content-Security-Policy', 'X-Content-Type-Options', 'immutable']) {
  check(headers.includes(header), '_headers', `lacks ${header}`)
}

// Nothing else is published: not the tenants' privacy template, no robots.txt (nothing asks for one yet)
const files = readdirSync(DIST, { recursive: true }).map(String)
check(!files.some((file) => /tenant|drafts|robots/.test(file)), DIST, 'tenant template or robots.txt')
check(!files.some((file) => /\.(js|mjs|map)$/.test(file)), DIST, 'a script')

if (failures.length > 0) {
  console.error(`\n${failures.length} failed:\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('\nall checks passed')

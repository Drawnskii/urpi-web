import { ORIGIN } from './pages'

export interface PublicPage {
  // The address the page answers at; none for the page of every other address
  url?: string
  lang: string
  title: string
  description?: string
  // The same page in each language, for search engines (hreflang)
  alternates?: { lang: string; url: string }[]
  // The body, rendered
  html: string
}

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Cloudflare's Email Obfuscation would hide the address behind a script: these comments opt the page out
const withoutEmailObfuscation = (body: string) => `<!--email_off-->${body}<!--email_on-->`

// The page inside the template the build made (public.html: the stylesheet, hashed)
export function documentOf(template: string, page: PublicPage): string {
  const head = [
    `<title>${escapeHtml(page.title)}</title>`,
    page.description && `<meta name="description" content="${escapeHtml(page.description)}">`,
    page.url && `<link rel="canonical" href="${ORIGIN}${page.url}">`,
    ...(page.alternates ?? []).map(({ lang, url }) => `<link rel="alternate" hreflang="${lang}" href="${ORIGIN}${url}">`),
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  ]
    .filter(Boolean)
    .join('\n    ')

  return template
    .replace('<html lang="es">', `<html lang="${page.lang}">`)
    .replace('<!--head-->', () => head)
    .replace('<!--body-->', () => withoutEmailObfuscation(page.html))
}

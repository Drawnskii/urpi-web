// The public pages: where each lives and in which language. Every URL here is named in Meta's app
// settings or its review (the legal ones) or is the home: keep them exactly as they are
export const ORIGIN = 'https://urpi.app'
export const LANGS = ['es', 'en'] as const
export const LEGAL_SLUGS = ['privacy', 'terms', 'data-deletion'] as const

export type Lang = (typeof LANGS)[number]
export type LegalSlug = (typeof LEGAL_SLUGS)[number]

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es')

export const homeUrl = (lang: Lang) => (lang === 'es' ? '/' : '/en')
export const legalUrl = (lang: Lang, slug: LegalSlug) => (lang === 'es' ? `/${slug}` : `/en/${slug}`)

// The files that answer one address. Both forms, so `/privacy` loads on every host: hosts with clean
// URLs serve the first as it is, the rest serve the second. `rel=canonical` names the one address
export function filesOf(url: string): string[] {
  if (url === '/') return ['index.html']
  return [`${url.slice(1)}.html`, `${url.slice(1)}/index.html`]
}

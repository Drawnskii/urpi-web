// The public pages (urpi.app): rendered to HTML once, at build time (scripts/build-public.mjs loads this
// module). Nothing here reaches a browser as JavaScript, so a page has no script, cookie or third-party request
import { renderToStaticMarkup } from 'react-dom/server'

import { HomePage } from './components/home-page'
import { LegalPage } from './components/legal-page'
import { NotFoundPage } from './components/not-found-page'
import type { PublicPage } from './document'
import { legalDocument } from './legal'
import { LANGS, LEGAL_SLUGS, homeUrl, legalUrl } from './pages'
import { HOMES } from './text'

export function renderPages(): PublicPage[] {
  const homes = LANGS.map((lang): PublicPage => ({
    url: homeUrl(lang),
    lang,
    title: HOMES[lang].title,
    description: HOMES[lang].lead,
    alternates: LANGS.map((alternate) => ({ lang: alternate, url: homeUrl(alternate) })),
    html: renderToStaticMarkup(<HomePage lang={lang} />),
  }))

  const legal = LEGAL_SLUGS.flatMap((slug) =>
    LANGS.map((lang): PublicPage => {
      const { title, html } = legalDocument(lang, slug)
      return {
        url: legalUrl(lang, slug),
        lang,
        title,
        alternates: LANGS.map((alternate) => ({ lang: alternate, url: legalUrl(alternate, slug) })),
        html: renderToStaticMarkup(<LegalPage lang={lang} slug={slug} html={html} />),
      }
    }),
  )

  return [...homes, ...legal]
}

// The page the host serves, with a 404, for any address that isn't one above
export function renderNotFound(): PublicPage {
  return { lang: 'es', title: 'Urpi', html: renderToStaticMarkup(<NotFoundPage />) }
}

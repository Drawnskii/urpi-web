import type { ReactNode } from 'react'

import { SiteFooter, type SiteFooterLink } from '@/shared/components/site/site-footer'

import { LEGAL_SLUGS, homeUrl, legalUrl, otherLang, type Lang, type LegalSlug } from '../pages'
import { CONTACT, LABELS } from '../text'

interface PageFooterProps {
  lang: Lang
  // The legal page this is the footer of
  current?: LegalSlug
  // The same page in the other language
  otherUrl: string
  // What goes under the links
  children?: ReactNode
}

// The app's footer with the public pages' links: the three legal pages in the page's language, the same page in
// the other language and the contact
export function PageFooter({ lang, current, otherUrl, children }: PageFooterProps) {
  const labels = LABELS[lang]
  const links: SiteFooterLink[] = [
    ...LEGAL_SLUGS.map((slug) => ({ label: labels[slug], href: legalUrl(lang, slug), current: slug === current })),
    { label: labels.other, href: otherUrl, lang: otherLang(lang) },
    { label: CONTACT, href: `mailto:${CONTACT}` },
  ]

  return (
    <SiteFooter homeHref={homeUrl(lang)} linksLabel={labels.nav} links={links}>
      {children}
    </SiteFooter>
  )
}

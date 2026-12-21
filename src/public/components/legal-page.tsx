import { homeUrl, legalUrl, otherLang, type Lang, type LegalSlug } from '../pages'
import { LanguageLink } from './language-link'
import { PageFooter } from './page-footer'
import { PageHeader } from './page-header'

interface LegalPageProps {
  lang: Lang
  slug: LegalSlug
  // The text, as HTML from the legal Markdown (legal.ts): trusted, written in this repository
  html: string
}

export function LegalPage({ lang, slug, html }: LegalPageProps) {
  const otherUrl = legalUrl(otherLang(lang), slug)

  return (
    <>
      <PageHeader homeHref={homeUrl(lang)}>
        <LanguageLink lang={lang} href={otherUrl} />
      </PageHeader>
      <main className="legal mx-auto w-full max-w-3xl px-4 py-8" dangerouslySetInnerHTML={{ __html: html }} />
      <PageFooter lang={lang} current={slug} otherUrl={otherUrl} />
    </>
  )
}

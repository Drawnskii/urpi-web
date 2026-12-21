import { BrandMark } from '@/shared/components/brand/brand-mark'
import { Button } from '@/shared/components/ui/button'

import { homeUrl, otherLang, type Lang } from '../pages'
import { CONTACT, HOMES, OWNER } from '../text'
import { LanguageLink } from './language-link'
import { PageFooter } from './page-footer'
import { PageHeader } from './page-header'

// The home with the words the site has always had; the landing page of MVP 11.1 replaces it
export function HomePage({ lang }: { lang: Lang }) {
  const text = HOMES[lang]
  const otherUrl = homeUrl(otherLang(lang))

  return (
    <>
      <PageHeader homeHref={homeUrl(lang)}>
        <LanguageLink lang={lang} href={otherUrl} />
      </PageHeader>

      <main className="mx-auto w-full max-w-6xl px-4">
        <section className="grid grid-cols-1 items-center gap-12 py-12 lg:grid-cols-2 lg:gap-8 lg:py-20">
          <div className="flex flex-col items-start gap-6">
            <h1 className="max-w-xl text-balance text-display text-foreground">{text.heading}</h1>
            <p className="max-w-xl text-pretty text-body-lg text-muted-foreground">{text.lead}</p>
            <Button variant="secondary" size="lg" className="h-auto min-h-10 font-sans break-all whitespace-normal" asChild>
              <a href={`mailto:${CONTACT}`}>
                {text.contact}: {CONTACT}
              </a>
            </Button>
          </div>
          <BrandMark className="mx-auto h-auto w-full max-w-md text-primary dark:text-secondary" aria-hidden="true" />
        </section>

        <section className="pb-16">
          <h2 className="mb-8">{text.stepsTitle}</h2>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {text.steps.map(([title, body], index) => (
              <li key={title} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6 text-card-foreground">
                <span className="font-mono text-label text-muted-foreground">{index + 1}</span>
                <h3>{title}</h3>
                <p className="text-pretty text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <PageFooter lang={lang} otherUrl={otherUrl}>
        <p className="max-w-2xl text-center text-caption text-muted-foreground">{text.disclaimer}</p>
        <p className="text-center text-caption text-muted-foreground">{OWNER}</p>
      </PageFooter>
    </>
  )
}

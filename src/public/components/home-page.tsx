import { BrandMark } from '@/shared/components/brand/brand-mark'
import { CombinationMark } from '@/shared/components/brand/combination-mark'

import { homeUrl, otherLang, type Lang } from '../pages'
import { CONTACT, HOMES, LABELS, OWNER } from '../text'
import { SiteFooter } from './site-footer'

// A page before the landing page of MVP 11.1 grows from it: the same words the site has always had
export function HomePage({ lang }: { lang: Lang }) {
  const text = HOMES[lang]
  const other = otherLang(lang)

  return (
    <>
      <div className="flex flex-col overflow-hidden bg-primary text-primary-foreground md:min-h-svh">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 pt-6">
          <a href={homeUrl(lang)} aria-label="Urpi">
            <CombinationMark className="h-10 w-auto" aria-hidden="true" />
          </a>
          <a
            href={homeUrl(other)}
            lang={other}
            hrefLang={other}
            className="inline-flex min-h-11 items-center font-mono text-label hover:underline underline-offset-4"
          >
            {LABELS[lang].other}
          </a>
        </header>
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-16 gap-y-12 px-6 py-14 md:flex-1 md:flex-nowrap md:py-8">
          <div className="flex min-w-0 flex-[1_1_26rem] flex-col items-start gap-6 md:flex-1">
            <h1 className="text-balance text-[clamp(2.25rem,6vw,3rem)] leading-[1.1] tracking-normal">{text.heading}</h1>
            <p className="text-body-lg text-pretty">{text.lead}</p>
            <a
              href={`mailto:${CONTACT}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-secondary px-5 font-sans text-body-sm font-medium break-all text-secondary-foreground hover:opacity-90"
            >
              {text.contact}: {CONTACT}
            </a>
          </div>
          <BrandMark className="h-auto max-h-[calc(100svh-9rem)] min-w-0 max-w-lg flex-[1_1_22rem] text-secondary md:flex-1" aria-hidden="true" />
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl px-6 py-16">
        <h2 className="mb-10">{text.stepsTitle}</h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(16rem,100%),1fr))] gap-x-10 gap-y-8">
          {text.steps.map(([title, body], index) => (
            <li key={title} className="border-t border-border pt-4">
              <span className="mb-2 block font-mono text-label text-muted-foreground">{index + 1}</span>
              <h3 className="mb-2">{title}</h3>
              <p className="text-pretty text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </main>

      <SiteFooter lang={lang} otherUrl={homeUrl(other)} className="max-w-6xl px-6 pt-0">
        <p>{text.disclaimer}</p>
        <p>{OWNER}</p>
      </SiteFooter>
    </>
  )
}

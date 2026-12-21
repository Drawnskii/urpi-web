import { CombinationMark } from '@/shared/components/brand/combination-mark'

import { LANGS, homeUrl } from '../pages'
import { NOT_FOUND } from '../text'

// What the host serves for an address nobody built: one page for both languages, since it can't know which
export function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12">
      <a href="/" aria-label="Urpi">
        <CombinationMark className="h-12 w-auto text-primary dark:text-foreground" aria-hidden="true" />
      </a>
      {LANGS.map((lang) => (
        <section key={lang} lang={lang} className="flex flex-col items-start gap-2">
          <h1>{NOT_FOUND[lang].title}</h1>
          <p>{NOT_FOUND[lang].text}</p>
          <a href={homeUrl(lang)} className="inline-flex min-h-11 items-center underline underline-offset-4">
            {NOT_FOUND[lang].home}
          </a>
        </section>
      ))}
    </main>
  )
}

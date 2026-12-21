import { LANGS, homeUrl } from '../pages'
import { NOT_FOUND } from '../text'
import { PageFooter } from './page-footer'
import { PageHeader } from './page-header'

// What the host serves for an address nobody built: one page for both languages, since it can't know which
export function NotFoundPage() {
  return (
    <>
      <PageHeader homeHref={homeUrl('es')} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12">
        {LANGS.map((lang) => (
          <section key={lang} lang={lang} className="flex flex-col items-start gap-2">
            <h1>{NOT_FOUND[lang].title}</h1>
            <p>{NOT_FOUND[lang].text}</p>
            <a href={homeUrl(lang)} className="inline-flex min-h-11 items-center text-primary underline dark:text-secondary">
              {NOT_FOUND[lang].home}
            </a>
          </section>
        ))}
      </main>
      <PageFooter lang="es" otherUrl={homeUrl('en')} />
    </>
  )
}

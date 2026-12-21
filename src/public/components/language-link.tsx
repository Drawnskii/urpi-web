import { Button } from '@/shared/components/ui/button'

import { otherLang, type Lang } from '../pages'
import { LABELS } from '../text'

// The link to the same page in the other language
export function LanguageLink({ lang, href }: { lang: Lang; href: string }) {
  const other = otherLang(lang)

  return (
    <Button variant="ghost" className="font-sans" asChild>
      <a href={href} lang={other} hrefLang={other}>
        {LABELS[lang].other}
      </a>
    </Button>
  )
}

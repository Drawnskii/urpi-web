import type { ComponentType, ComponentProps, ReactNode } from 'react'

import { BrandMark } from '@/shared/components/brand/brand-mark'
import { Button } from '@/shared/components/ui/button'
import { Separator } from '@/shared/components/ui/separator'
import { t } from '@/shared/i18n'

// Read once: a render must not call Date (React purity); a year changes rarely enough
const YEAR = new Date().getFullYear()

export interface SiteFooterLink {
  label: string
  href: string
  // The page this footer is on
  current?: boolean
  // The language of the page it leads to, when it isn't the page's own
  lang?: string
}

interface SiteFooterSocial {
  label: string
  href: string
  icon: ComponentType<ComponentProps<'svg'>>
}

interface SiteFooterProps {
  // Where the logo leads
  homeHref: string
  linksLabel: string
  links: SiteFooterLink[]
  social?: SiteFooterSocial[]
  // What goes between the links and the copyright
  children?: ReactNode
}

// The footer of the marketing pages and of the public ones (urpi.app): the mark, the links, the copyright.
// Plain markup, so the public pages can render it with no script
export function SiteFooter({ homeHref, linksLabel, links, social = [], children }: SiteFooterProps) {
  return (
    <footer className="w-full border-t border-border bg-background py-10 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4">
        <a href={homeHref} aria-label={t('Urpi home')}>
          <BrandMark className="h-12 w-auto overflow-visible text-primary dark:text-sidebar-foreground" aria-hidden="true" />
        </a>

        <nav aria-label={linksLabel}>
          <ul className="flex flex-row flex-wrap items-center justify-center gap-1 font-sans text-body-sm">
            {links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  lang={item.lang}
                  hrefLang={item.lang}
                  aria-current={item.current ? 'page' : undefined}
                  className="inline-flex min-h-11 items-center rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {social.length > 0 && (
          <ul aria-label={t('Social media')} className="flex flex-row items-center justify-center gap-2">
            {social.map((item) => (
              <li key={item.label}>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" asChild>
                  <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label}>
                    <item.icon className="size-5" />
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}

        {children}
      </div>

      <Separator className="my-8" />

      <div className="mx-auto flex max-w-6xl justify-center px-4">
        <small className="text-center text-caption text-muted-foreground">
          {t('© {YEAR} Urpi. All rights reserved.', { YEAR })}
        </small>
      </div>
    </footer>
  )
}

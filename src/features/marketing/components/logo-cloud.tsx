import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import type { Client } from '../model/client'

interface LogoCloudProps {
  clients: Client[]
}

export function LogoCloud({ clients }: LogoCloudProps) {
  return (
    <section
      aria-label={t('Businesses using Urpi')}
      className="border-b border-border bg-background pt-10 pb-24"
    >
      <div className="mx-auto w-full max-w-6xl px-10">
        <ul className="grid grid-cols-2 gap-x-12 gap-y-12 sm:grid-cols-3 sm:gap-x-16 sm:gap-y-16 md:grid-cols-4">
          {clients.map((client) => {
            const hasWebsite = Boolean(client.website)

            const itemClasses = cn(
              'flex items-center justify-center transition-[opacity,filter,scale] duration-300 ease-out pointer-coarse:min-h-11',
              'opacity-60 saturate-20 hover:opacity-100 hover:saturate-100',
              'dark:opacity-60 dark:brightness-0 dark:invert dark:hover:opacity-100',
              hasWebsite && 'hover:scale-110',
            )

            const logo = (
              <img
                src={client.logoSrc}
                alt={client.name}
                loading="lazy"
                className="h-9 w-auto object-contain sm:h-10"
              />
            )

            return (
              <li key={client.name} className="flex items-center justify-center">
                {hasWebsite ? (
                  <a
                    href={client.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={itemClasses}
                  >
                    {logo}
                  </a>
                ) : (
                  <div className={itemClasses}>{logo}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

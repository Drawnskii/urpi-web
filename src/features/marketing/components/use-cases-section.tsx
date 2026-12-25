import { ArrowRightIcon } from 'lucide-react'

import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { t } from '@/shared/i18n'

import type { UseCase } from '../model/use-case'
import { CardCarousel } from './card-carousel'
import { UseCaseArt } from './use-case-art'
import { UseCasePreview } from './use-case-preview'
import './backdrops.css'

interface UseCasesSectionProps {
  headline: string
  /** Five or more, what the carousel needs */
  cases: UseCase[]
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** What Urpi gets done, a card each */
export function UseCasesSection({ headline, cases, contactPhone }: UseCasesSectionProps) {
  return (
    <section
      aria-labelledby="use-cases-section-heading"
      className="w-full border-b border-border bg-muted/40 py-12 lg:py-16"
    >
      <h2
        id="use-cases-section-heading"
        className="mx-auto max-w-2xl px-4 text-center text-h1 text-balance text-foreground"
      >
        {headline}
      </h2>

      <CardCarousel
        items={cases}
        cardClassName="use-case-card group/use-case relative isolate flex flex-col items-start overflow-hidden rounded-xl p-6 text-primary-foreground xl:p-8"
      >
        {(useCase, isCopy) => (
          <>
            <h3 className="text-h4">{useCase.title}</h3>
            <UseCaseArt id={useCase.id} />
            <UseCasePreview id={useCase.id} />
            <p className="mb-6 font-heading text-h2">{useCase.outcome}</p>
            <WhatsAppButton
              variant="secondary"
              className="relative mt-auto"
              tabIndex={isCopy ? -1 : undefined}
              phone={contactPhone}
              message={useCase.message}
              icon={ArrowRightIcon}
            >
              {useCase.action}
            </WhatsAppButton>
          </>
        )}
      </CardCarousel>

      <div className="mt-10 flex flex-col items-center gap-3 px-4 text-center">
        <h3 className="text-h3 text-foreground">{t('Not Sure What You Need?')}</h3>
        <WhatsAppButton
          variant="outline"
          phone={contactPhone}
          message={t('Hi! I am not sure how Urpi would help my business.')}
        >
          {t('Talk to us')}
        </WhatsAppButton>
      </div>
    </section>
  )
}

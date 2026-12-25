import { useState } from 'react'
import { ArrowRightIcon } from 'lucide-react'

import { DialogView } from '@/shared/components/dialog-view'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/components/ui/dialog'
import { t } from '@/shared/i18n'

import type { Result } from '../model/result'
import { CardCarousel } from './card-carousel'
import { ContactActions } from './contact-actions'
import { ResultArt } from './result-art'
import './backdrops.css'

interface ResultsSectionProps {
  headline: string
  /** Five or more, what the carousel needs */
  results: Result[]
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** What clients got out of Urpi, a card each, with the case study behind a button */
export function ResultsSection({ headline, results, connectHref, contactPhone }: ResultsSectionProps) {
  return (
    <section aria-labelledby="results-section-heading" className="w-full border-b border-border bg-background py-12 lg:py-16">
      <h2
        id="results-section-heading"
        className="mx-auto max-w-2xl px-4 text-center text-h1 text-balance text-foreground"
      >
        {headline}
      </h2>

      <ContactActions className="mt-6 justify-center px-4" connectHref={connectHref} contactPhone={contactPhone} />

      <CardCarousel
        items={results}
        cardClassName="result-card relative isolate flex flex-col overflow-hidden rounded-xl p-6 text-primary-foreground xl:p-8"
      >
        {(result, isCopy) => (
          <>
            <div className="flex items-center justify-between gap-3">
              {/* Clients' logos come in their own colors: all white here */}
              <h3>
                <img src={result.client.logoSrc} alt={result.client.name} loading="lazy" className="h-8 w-auto brightness-0 invert" />
              </h3>
              <Badge variant="secondary">{result.service}</Badge>
            </div>

            {/* Edge to edge, fading into the card before the numbers */}
            <div className="result-art relative -z-10 -mx-6 my-4 self-stretch xl:-mx-8">
              <ResultArt variant={results.indexOf(result)} />
            </div>

            <ResultStats stats={result.stats} />
            {result.caseStudy && <CaseStudy result={result} isCopy={isCopy} />}
          </>
        )}
      </CardCarousel>
    </section>
  )
}

interface ResultStatsProps {
  stats: Result['stats']
}

function ResultStats({ stats }: ResultStatsProps) {
  return (
    // flex-1: in a card, the button below stays at the bottom
    <dl className="flex flex-1 flex-col gap-3">
      {stats.map(({ value, label }) => (
        // The number reads first, its name stays the term
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-body-sm opacity-80">{label}</dt>
          <dd className="font-heading text-h3">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

interface CaseStudyProps {
  result: Result
  isCopy: boolean
}

function CaseStudy({ result, isCopy }: CaseStudyProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="link"
          size="lg"
          tabIndex={isCopy ? -1 : undefined}
          className="relative mt-4 self-end px-0 text-secondary has-data-[icon=inline-end]:pr-0"
        >
          {t('Case study')}
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogView title={result.client.name} description={result.caseStudy} onCancel={() => setIsOpen(false)}>
          <ResultStats stats={result.stats} />
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}

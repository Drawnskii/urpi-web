import { ArrowRightIcon } from 'lucide-react'

import { WhatsAppIcon } from '@/shared/components/icons/whatsapp-icon'
import { Button } from '@/shared/components/ui/button'

import type { ObjectionAnswer } from '../model/objection'
import { VideoPlayer } from './video-player'

interface ObjectionsVideoSectionProps {
  headline: string
  objections: ObjectionAnswer[]
  videoUrl: string
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

export function ObjectionsVideoSection({
  headline,
  objections,
  videoUrl,
  connectHref,
  contactPhone,
}: ObjectionsVideoSectionProps) {
  return (
    <section
      aria-labelledby="video-section-heading"
      className="w-full border-b border-border bg-muted/40 py-16 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h2 id="video-section-heading" className="text-h1 text-foreground">
            {headline}
          </h2>

          <ul className="mt-6">
            {objections.map(({ id, answer, icon: Icon }) => (
              <li key={id} className="flex items-center gap-3 py-1">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <Icon className="size-3.5" />
                </span>
                <span className="font-heading text-body-sm text-foreground">{answer}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="secondary">
              <a href={connectHref}>
                Connect your WhatsApp
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>

            <Button asChild variant="outline" size="lg">
              <a
                href={`https://wa.me/${contactPhone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contactPhone}
                <WhatsAppIcon data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <VideoPlayer videoUrl={videoUrl} ariaLabel={headline} />
        </div>
      </div>
    </section>
  )
}

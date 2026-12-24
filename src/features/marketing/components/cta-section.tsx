import { ContactActions } from './contact-actions'

interface CtaSectionProps {
  headline: string
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** The last call, on the backdrop of the ClosingPanel around it */
export function CtaSection({ headline, connectHref, contactPhone }: CtaSectionProps) {
  return (
    <section aria-labelledby="cta-section-heading" className="flex flex-col items-center gap-8 px-4 py-16 text-center lg:py-24">
      <h2 id="cta-section-heading" className="max-w-xl text-h1 text-balance">
        {headline}
      </h2>
      <ContactActions className="justify-center" connectHref={connectHref} contactPhone={contactPhone} />
    </section>
  )
}

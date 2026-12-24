import { ContactActions } from './contact-actions'
import './backdrops.css'

interface CtaSectionProps {
  headline: string
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** The last call, a drawn panel from edge to edge. The footer's own line closes it */
export function CtaSection({ headline, connectHref, contactPhone }: CtaSectionProps) {
  return (
    // dark: the panel is deep teal in both themes, so what sits on it takes the dark roles
    <section
      aria-labelledby="cta-section-heading"
      className="cta-panel dark relative isolate flex w-full flex-col items-center gap-8 px-4 py-16 text-center text-foreground lg:py-24"
    >
      <h2 id="cta-section-heading" className="max-w-xl text-h1 text-balance">
        {headline}
      </h2>
      <ContactActions className="justify-center" connectHref={connectHref} contactPhone={contactPhone} />
    </section>
  )
}

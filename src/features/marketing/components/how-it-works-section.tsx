import type { Step, StepId } from '../model/step'
import { ContactActions } from './contact-actions'
import './how-it-works-section.css'

interface HowItWorksSectionProps {
  headline: string
  /** Four, a row of them on a laptop */
  steps: Step[]
  /** A square picture for each step, transparent where the backdrop should show */
  images: Record<StepId, string>
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** How a business gets to an agent that answers: a picture, a number and a line for each step */
export function HowItWorksSection({ headline, steps, images, connectHref, contactPhone }: HowItWorksSectionProps) {
  return (
    <section aria-labelledby="how-it-works-heading" className="w-full border-b border-border bg-muted/40 py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="how-it-works-heading" className="mx-auto max-w-2xl text-center text-h1 text-balance text-foreground">
          {headline}
        </h2>

        <ol className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.id} className="flex flex-col items-start">
              <div className="step-tile aspect-square w-full overflow-hidden rounded-xl">
                {/* The title and the description say what it shows */}
                <img src={images[step.id]} alt="" width={960} height={960} loading="lazy" className="size-full" />
              </div>
              <span
                aria-hidden="true"
                className="mt-5 flex size-8 items-center justify-center rounded-lg border border-foreground/30 font-mono text-label text-foreground"
              >
                {index + 1}
              </span>
              <h3 className="mt-3 text-h4 text-foreground">{step.title}</h3>
              <p className="mt-1 text-body-sm text-pretty text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>

        <ContactActions className="mt-10 justify-center" connectHref={connectHref} contactPhone={contactPhone} />
      </div>
    </section>
  )
}

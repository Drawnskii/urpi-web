import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/components/ui/accordion'

import type { Question } from '../model/question'
import { WhatsAppButton } from './whatsapp-button'

interface FaqSectionProps {
  headline: string
  questions: Question[]
  /** The WhatsApp number to write to, written any way */
  contactPhone: string
}

/** The questions before signing up, one open at a time, beside where to ask any other */
export function FaqSection({ headline, questions, contactPhone }: FaqSectionProps) {
  return (
    <section aria-labelledby="faq-section-heading" className="w-full border-b border-border bg-background py-12 lg:py-16">
      {/* items-start: the headline stays put while the list changes */}
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-5 lg:gap-12">
        <div className="text-center lg:col-span-2 lg:text-left">
          <h2 id="faq-section-heading" className="mx-auto max-w-xs text-h1 text-balance text-foreground lg:mx-0">
            {headline}
          </h2>
          <p className="mx-auto mt-4 max-w-sm text-body-sm text-balance text-muted-foreground lg:mx-0">
            Can’t find what you’re looking for?{' '}
            <WhatsAppButton
              variant="link"
              phone={contactPhone}
              message="Hi! I have a question about Urpi."
              // In the line, as part of the sentence; the brand's teal is too dim on the dark page
              className="h-auto gap-1 px-0 align-baseline underline hover:opacity-70 has-data-[icon=inline-end]:pr-0 dark:text-foreground"
            >
              Contact us
            </WhatsAppButton>
          </p>
        </div>

        {/* With all closed, the space of an answer stays (pb-10, given up as fast as one opens): nothing below moves */}
        <Accordion
          type="single"
          collapsible
          defaultValue={questions[0]?.id}
          className="pb-10 transition-[padding] duration-200 ease-[ease-out] has-data-[state=open]:pb-0 lg:col-span-3 lg:-mt-3"
        >
          {questions.map(({ id, question, answer }) => (
            <AccordionItem key={id} value={id}>
              <AccordionTrigger className="border-0 py-5 text-body">{question}</AccordionTrigger>
              <AccordionContent className="pb-5 text-muted-foreground">{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/components/ui/accordion'
import { whatsappLink } from '@/shared/lib'

import type { Question } from '../model/question'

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
          <p className="mx-auto mt-4 max-w-sm text-body text-pretty text-muted-foreground lg:mx-0">
            Can’t find what you’re looking for?{' '}
            <a
              href={whatsappLink(contactPhone, 'Hi! I have a question about Urpi.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4 hover:no-underline"
            >
              Contact us
            </a>
            .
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

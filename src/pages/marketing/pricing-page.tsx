import { useSuspenseQuery } from '@tanstack/react-query'
import { ArrowRightIcon } from 'lucide-react'

import { APP_LOGIN_URL } from '@/features/auth'
import { billingQueries, PlanOffer, PlanOffers } from '@/features/billing'
import { GodRays, PlanComparisonSection } from '@/features/marketing'
import { Button } from '@/shared/components/ui/button'
import { useDocumentTitle } from '@/shared/hooks'
import { t } from '@/shared/i18n'

export function PricingPage() {
  const { data: plans } = useSuspenseQuery(billingQueries.plans())
  useDocumentTitle(t('Pricing'))

  return (
    <main className="relative -mt-16 overflow-x-clip pt-16">
      <GodRays />
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-18 lg:pb-24">
        <h1 className="mx-auto max-w-2xl text-center text-h1 text-balance text-foreground sm:text-display">
          {t('Choose the Right Plan for Your Business')}
        </h1>
        <p className="mt-4 mb-10 text-center text-body-lg text-balance text-muted-foreground lg:mb-16">
          {t('Pay month by month. Cancel anytime.')}
        </p>
        <PlanOffers>
          {plans.map((plan) => (
            <PlanOffer key={plan.code} plan={plan}>
              <Button asChild size="lg" variant={plan.featured ? 'secondary' : 'outline'}>
                <a href={APP_LOGIN_URL} aria-label={t('Get Started with {name}', { name: plan.name })}>
                  {t('Get Started')}
                  <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
                </a>
              </Button>
            </PlanOffer>
          ))}
        </PlanOffers>
      </section>

      {plans.length > 1 && <PlanComparisonSection headline={t('Compare the Plans')} plans={plans} />}
    </main>
  )
}

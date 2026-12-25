import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CheckIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { can, isSupport, useCurrentTenant, type BusinessType } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Progress } from '@/shared/components/ui/progress'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { useSkipOnboardingStep } from '../api/onboarding-mutations'
import { onboardingQueries } from '../api/onboarding-queries'
import {
  currentStep,
  FAQ_EXAMPLES,
  ONBOARDING_STEPS,
  ONBOARDING_TASKS,
  type OnboardingStep,
} from '../model/onboarding'

// The owner's way from a new business to an agent that answers. It stays until every step is done or skipped;
// nothing for other members, or once complete
export function OnboardingChecklist() {
  const tenant = useCurrentTenant()
  const isAllowed = can(tenant, 'MANAGE_BUSINESS')
  const { data, isError } = useQuery({ ...onboardingQueries.checklist(), enabled: isAllowed })
  const skip = useSkipOnboardingStep()
  const titleId = useId()

  if (!tenant || !isAllowed) return null
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The setup checklist could not be loaded. Try again.')}
      </p>
    )
  }
  if (!data || data.complete) return null

  const passed = data.steps.filter((each) => each.outcome).length
  const current = currentStep(data.steps)

  return (
    <section aria-labelledby={titleId} className="flex shrink-0 flex-col gap-4 rounded-xl border bg-card p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id={titleId} className="text-h3">
            {t('Get your agent answering')}
          </h2>
          <p className="text-body-sm text-muted-foreground tabular-nums">
            {t('{left} of {total} steps left', { left: data.steps.length - passed, total: data.steps.length })}
          </p>
        </div>
        <Progress value={(passed / data.steps.length) * 100} aria-labelledby={titleId} />
      </header>
      <ol className="flex flex-col divide-y">
        {data.steps.map((step, index) => (
          <StepRow
            key={step.step}
            step={step}
            number={index + 1}
            isCurrent={step === current}
            businessType={tenant.business_type}
          >
            {step.optional && !isSupport(tenant) && (
              <Button writes type="button" variant="ghost" onClick={() => skip.mutate(step.step)} disabled={skip.isPending}>
                {t('Skip')}
              </Button>
            )}
          </StepRow>
        ))}
      </ol>
      {skip.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('Couldn\'t skip it: {message}', { message: skip.error.message })}
        </p>
      )}
    </section>
  )
}

interface StepRowProps {
  step: OnboardingStep
  number: number
  isCurrent: boolean
  businessType: BusinessType
  children: ReactNode // the current step's other action
}

// A passed step is a line; the current one says what to do; the others wait, each a link to its page
function StepRow({ step, number, isCurrent, businessType, children }: StepRowProps) {
  const { title, description, to, action } = ONBOARDING_STEPS[step.step]
  const isDone = step.outcome === 'DONE'

  return (
    <li aria-current={isCurrent ? 'step' : undefined} className="flex gap-3 py-3">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border text-caption tabular-nums',
          isDone && 'border-primary bg-primary text-primary-foreground',
          isCurrent && 'border-primary',
        )}
      >
        {isDone ? <CheckIcon className="size-3.5" /> : number}
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        {step.outcome ? (
          <p className="text-muted-foreground">
            {title}
            <span className="sr-only">{isDone ? t(', done') : ''}</span>
            {!isDone && t(' (skipped)')}
          </p>
        ) : isCurrent ? (
          <>
            <h3 className="text-body font-medium">{title}</h3>
            <p className="text-body-sm text-muted-foreground">{description}</p>
            {step.missing.length > 0 && (
              <ul className="list-disc pl-5 text-body-sm">
                {step.missing.map((task) => (
                  <li key={task}>{ONBOARDING_TASKS[task]}</li>
                ))}
              </ul>
            )}
            {step.missing.includes('FAQS') && (
              <p className="text-body-sm text-muted-foreground">
                {t('For example: {examples}', { examples: FAQ_EXAMPLES[businessType].join(' · ') })}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to={to}>{action}</Link>
              </Button>
              {children}
            </div>
          </>
        ) : (
          <Link to={to} className="touch-target underline-offset-4 hover:underline">
            {title}
          </Link>
        )}
      </div>
    </li>
  )
}

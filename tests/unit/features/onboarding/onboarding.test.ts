import { describe, expect, it } from 'vitest'

import { currentStep, type OnboardingStep } from '@/features/onboarding/model/onboarding'

function step(key: OnboardingStep['step'], outcome: OnboardingStep['outcome'] = null): OnboardingStep {
  return { step: key, outcome, optional: false, missing: [] }
}

describe('currentStep', () => {
  it('is the first one neither done nor skipped', () => {
    const steps = [step('BUSINESS', 'DONE'), step('WHATSAPP'), step('PAYMENT_METHOD', 'SKIPPED'), step('KNOWLEDGE')]

    expect(currentStep(steps)?.step).toBe('WHATSAPP')
    expect(currentStep([step('PAYMENT_METHOD', 'SKIPPED'), step('KNOWLEDGE')])?.step).toBe('KNOWLEDGE')
  })

  it('is none once every step is passed', () => {
    expect(currentStep([step('BUSINESS', 'DONE'), step('GO_LIVE', 'DONE')])).toBeUndefined()
  })
})

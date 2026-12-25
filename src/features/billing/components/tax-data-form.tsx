import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { buyerInput, checkBuyer, emptyBuyer, type BillingDetails, type BuyerErrors } from '../model/buyer'
import { BuyerFields } from './buyer-fields'

interface TaxDataFormProps {
  details: BillingDetails | null // null: none given yet
  save: UseMutationResult<BillingDetails, Error, BillingDetails>
}

// A business's tax data: the owner's own, or staff's for it
export function TaxDataForm({ details, save }: TaxDataFormProps) {
  const [buyer, setBuyer] = useState(details ?? emptyBuyer)
  const [errors, setErrors] = useState<BuyerErrors>({})

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkBuyer(buyer)
    setErrors(found)
    if (Object.keys(found).length === 0) save.mutate(buyerInput(buyer))
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col items-start gap-3">
      <div className="w-full">
        <BuyerFields
          id="tax-data"
          buyer={buyer}
          errors={errors}
          onChange={(next) => {
            setBuyer(next)
            save.reset() // "Saved" no longer holds
          }}
        />
      </div>
      {save.isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {save.error.message}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" variant="outline" disabled={save.isPending}>
          {save.isPending ? t('Saving…') : t('Save tax data')}
        </Button>
        <output className="text-body-sm text-muted-foreground">{save.isSuccess && t('Saved')}</output>
      </div>
    </form>
  )
}

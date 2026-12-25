import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { BUYER_ID_TYPES, type BillingDetails, type BuyerErrors } from '../model/buyer'

interface BuyerFieldsProps {
  id: string // the form's, to tell its fields from another's
  buyer: BillingDetails
  errors: BuyerErrors
  onChange: (buyer: BillingDetails) => void
}

// The tax data an invoice is made out to
export function BuyerFields({ id, buyer, errors, onChange }: BuyerFieldsProps) {
  const set = (values: Partial<BillingDetails>) => onChange({ ...buyer, ...values })
  const field = (name: keyof BuyerErrors) => ({
    id: `${id}-${name}`,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${id}-${name}-note` : undefined,
  })

  return (
    <div className="flex flex-col gap-3">
      <LabelledSelect
        id={`${id}-type`}
        label={t('Identification')}
        className="w-full"
        value={buyer.id_type}
        options={BUYER_ID_TYPES}
        onChange={(id_type) => set({ id_type })}
      />
      {buyer.id_type !== 'FINAL_CONSUMER' && (
        <>
          <FormField id={`${id}-identification`} label={t('Number')} error={errors.identification}>
            <Input {...field('identification')} maxLength={20} value={buyer.identification} onChange={(event) => set({ identification: event.target.value })} />
          </FormField>
          <FormField id={`${id}-name`} label={t('Name or company name')} error={errors.name}>
            <Input {...field('name')} maxLength={300} value={buyer.name} onChange={(event) => set({ name: event.target.value })} />
          </FormField>
          <FormField id={`${id}-address`} label={t('Address')}>
            <Input id={`${id}-address`} maxLength={300} value={buyer.address ?? ''} onChange={(event) => set({ address: event.target.value })} />
          </FormField>
        </>
      )}
      <FormField id={`${id}-email`} label={t('Email for invoices')} error={errors.email}>
        <Input {...field('email')} type="email" value={buyer.email ?? ''} onChange={(event) => set({ email: event.target.value })} />
      </FormField>
    </div>
  )
}

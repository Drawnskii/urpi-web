import { PlusIcon, Trash2Icon } from 'lucide-react'
import { useState, type ReactNode, type SubmitEvent } from 'react'

import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'

import { useSaveSetup } from '../api/invoicing-mutations'
import { DOCUMENT_LABELS, ENVIRONMENTS, IVA_OPTIONS, PAYMENT_FORMS } from '../model/invoicing'
import {
  checkSetup,
  MAX_EXTRA_FIELDS,
  newExtraField,
  setupDraft,
  setupInput,
  type ExtraField,
  type Issuer,
  type Setup,
  type SetupDraft,
} from '../model/setup'

type TextKey = { [Key in keyof Issuer]: Issuer[Key] extends string ? Key : never }[keyof Issuer]

const ISSUER_FIELDS: { key: TextKey; label: string; maxLength: number; hint?: string }[] = [
  { key: 'ruc', label: 'RUC', maxLength: 13 },
  { key: 'business_name', label: 'Razón social', maxLength: 300 },
  { key: 'trade_name', label: 'Nombre comercial', maxLength: 300 },
  { key: 'address', label: 'Dirección matriz', maxLength: 300 },
  { key: 'branch_address', label: 'Dirección del establecimiento', maxLength: 300, hint: 'Empty: the matriz' },
  { key: 'special_taxpayer', label: 'Contribuyente especial', maxLength: 13, hint: 'Resolution number, if you are one' },
  { key: 'withholding_agent', label: 'Agente de retención', maxLength: 8, hint: 'Resolution number, if you are one' },
  { key: 'large_taxpayer', label: 'Gran contribuyente', maxLength: 300, hint: 'Resolution, if you are one' },
]

const ISSUER_FLAGS = [
  { key: 'accounting_required', label: 'Obligado a llevar contabilidad' },
  { key: 'rimpe', label: 'Print the RIMPE legend' },
] as const

const AUTOMATIC = [
  { key: 'auto_invoice', label: 'Invoice every approved payment' },
  { key: 'auto_email', label: 'Email each invoice once the SRI authorizes it' },
] as const

// Everything invoices are made of but the certificate, saved as one: it applies from the next invoice
export function SetupForm({ setup }: { setup: Setup }) {
  const [draft, setDraft] = useState(() => setupDraft(setup))
  const [problem, setProblem] = useState<string>()
  const save = useSaveSetup()

  function set(values: Partial<SetupDraft>) {
    setDraft({ ...draft, ...values })
    save.reset() // "Saved" no longer holds
  }

  const setIssuer = (values: Partial<Issuer>) => set({ issuer: { ...draft.issuer, ...values } })
  const setSeries = (index: number, values: Partial<SetupDraft['series'][number]>) =>
    set({ series: draft.series.map((one, at) => (at === index ? { ...one, ...values } : one)) })
  const setExtra = (key: string, values: Partial<ExtraField>) =>
    set({ extra_fields: draft.extra_fields.map((field) => (field.key === key ? { ...field, ...values } : field)) })

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = checkSetup(draft)
    setProblem(wrong)
    if (!wrong) save.mutate(setupInput(draft))
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col items-start gap-4">
      <Group title="Issuer">
        <div className="grid gap-3 sm:grid-cols-2">
          {ISSUER_FIELDS.map(({ key, label, maxLength, hint }) => (
            <FormField key={key} id={`issuer-${key}`} label={label} hint={hint}>
              <Input
                id={`issuer-${key}`}
                aria-describedby={hint ? `issuer-${key}-note` : undefined}
                maxLength={maxLength}
                value={draft.issuer[key]}
                onChange={(event) => setIssuer({ [key]: event.target.value })}
              />
            </FormField>
          ))}
        </div>
        {ISSUER_FLAGS.map(({ key, label }) => (
          <Check key={key} id={`issuer-${key}`} label={label} checked={draft.issuer[key]} onChange={(checked) => setIssuer({ [key]: checked })} />
        ))}
      </Group>

      <Group title="Series">
        <p className="text-body-sm text-muted-foreground">
          Establishment, emission point and first number of each. The first number is fixed once one has been used.
        </p>
        {draft.series.map((series, index) => {
          const id = `series-${series.environment}-${series.document_type}`
          return (
            <fieldset key={id} className="flex flex-col gap-1.5">
              <legend className="mb-1 text-body-sm font-medium">
                {DOCUMENT_LABELS[series.document_type]}, {ENVIRONMENTS[`${series.environment}`].toLowerCase()}
              </legend>
              <div className="grid max-w-md grid-cols-3 gap-2">
                <Input
                  aria-label="Establishment"
                  inputMode="numeric"
                  maxLength={3}
                  value={series.establishment}
                  onChange={(event) => setSeries(index, { establishment: event.target.value })}
                />
                <Input
                  aria-label="Emission point"
                  inputMode="numeric"
                  maxLength={3}
                  value={series.emission_point}
                  onChange={(event) => setSeries(index, { emission_point: event.target.value })}
                />
                <Input
                  aria-label="First number"
                  inputMode="numeric"
                  maxLength={9}
                  disabled={setup.series[index]?.used} // as the server has it now: a test invoice uses one
                  value={series.first_number}
                  onChange={(event) => setSeries(index, { first_number: event.target.value })}
                />
              </div>
            </fieldset>
          )
        })}
      </Group>

      <Group title="What an invoice says">
        <div className="flex flex-wrap gap-3">
          <LabelledSelect id="setup-iva" label="IVA rate" value={draft.iva_rate} options={IVA_OPTIONS} onChange={(iva_rate) => set({ iva_rate })} />
          <LabelledSelect
            id="setup-payment"
            label="A Payphone charge was paid by"
            className="w-56"
            value={draft.payment_form}
            options={PAYMENT_FORMS}
            onChange={(payment_form) => set({ payment_form })}
          />
        </div>
        <FormField id="setup-line" label="A payment’s line" hint="{plan} is the plan’s name. The period paid for is added after it">
          <Input
            id="setup-line"
            aria-describedby="setup-line-note"
            maxLength={200}
            value={draft.line_description}
            onChange={(event) => set({ line_description: event.target.value })}
          />
        </FormField>
        <div className="flex flex-col items-start gap-2">
          <p className="text-body-sm font-medium">Additional information</p>
          {draft.extra_fields.map((field, index) => (
            <div key={field.key} className="flex w-full items-center gap-2">
              <Input aria-label={`Field ${index + 1} name`} maxLength={300} value={field.name} onChange={(event) => setExtra(field.key, { name: event.target.value })} />
              <Input aria-label={`Field ${index + 1} value`} maxLength={300} value={field.value} onChange={(event) => setExtra(field.key, { value: event.target.value })} />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove field ${index + 1}`}
                onClick={() => set({ extra_fields: draft.extra_fields.filter((other) => other.key !== field.key) })}
              >
                <Trash2Icon aria-hidden="true" />
              </Button>
            </div>
          ))}
          {draft.extra_fields.length < MAX_EXTRA_FIELDS && (
            <Button type="button" variant="outline" size="sm" onClick={() => set({ extra_fields: [...draft.extra_fields, newExtraField()] })}>
              <PlusIcon aria-hidden="true" />
              Add a field
            </Button>
          )}
        </div>
      </Group>

      <Group title="Automatic">
        {AUTOMATIC.map(({ key, label }) => (
          <Check key={key} id={`setup-${key}`} label={label} checked={draft[key]} onChange={(checked) => set({ [key]: checked })} />
        ))}
      </Group>

      {(problem ?? save.error) && (
        <p role="alert" className="text-body-sm text-destructive">
          {problem ?? save.error?.message}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save setup'}
        </Button>
        <output className="text-body-sm text-muted-foreground">{save.isSuccess && 'Saved'}</output>
      </div>
    </form>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-h4">{title}</h2>
      {children}
    </section>
  )
}

function Check({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(next) => onChange(next === true)} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  )
}

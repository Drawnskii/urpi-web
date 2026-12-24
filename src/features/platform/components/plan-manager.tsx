import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { BUSINESS_MODULES, type BusinessModule } from '@/features/tenants'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { formatCount, formatMoney } from '@/shared/lib'

import { useSavePlan } from '../api/platform-mutations'
import { platformQueries } from '../api/platform-queries'
import { copyDraft, isPlanCode, planDraft, planFields, type AdminPlan, type PlanDraft } from '../model/plans'

// What the dialog is about: a plan being edited, or a new one (empty or a copy)
interface Editing {
  plan: AdminPlan | null // null: a new one
  draft: PlanDraft
}

const moduleNames = (modules: BusinessModule[]) =>
  BUSINESS_MODULES.filter(({ value }) => modules.includes(value))
    .map(({ label }) => label)
    .join(', ') || 'None'

// The plans Urpi sells: staff write them, and put them on or off sale
export function PlanManager() {
  const { data: plans, isPending, isError } = useQuery(platformQueries.plans())
  const [editing, setEditing] = useState<Editing | null>(null)
  const sale = useSavePlan()

  if (isPending) return <Skeleton aria-hidden="true" className="h-40 w-full rounded-xl" />
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        The plans could not be loaded. Try again.
      </p>
    )
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="w-full overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Messages</TableHead>
              <TableHead className="text-right">People</TableHead>
              <TableHead>Modules</TableHead>
              <TableHead>Card at Meta</TableHead>
              <TableHead>On sale</TableHead>
              <TableHead className="text-right">Businesses</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.map((plan) => (
              <TableRow key={plan.code}>
                <TableCell>
                  <span className="flex items-center gap-2 font-medium">
                    {plan.name}
                    {plan.featured && <Badge variant="secondary">Most popular</Badge>}
                    {plan.coming_soon && <Badge variant="outline">Coming soon</Badge>}
                  </span>
                  <span className="block font-mono text-body-sm text-muted-foreground">{plan.code}</span>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {plan.contact_only ? 'By contact' : formatMoney(plan.price, plan.currency)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatCount(plan.messages_per_month)}</TableCell>
                <TableCell className="text-right tabular-nums">{plan.seats}</TableCell>
                <TableCell className="whitespace-normal">{moduleNames(plan.modules)}</TableCell>
                <TableCell>{plan.requires_meta_card ? 'Required' : 'Optional'}</TableCell>
                <TableCell>{plan.on_sale ? 'Yes' : 'No'}</TableCell>
                <TableCell className="text-right tabular-nums">{plan.businesses}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Edit: ${plan.name}`}
                      onClick={() => setEditing({ plan, draft: planDraft(plan) })}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Duplicate: ${plan.name}`}
                      onClick={() => setEditing({ plan: null, draft: copyDraft(plan) })}
                    >
                      Duplicate
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`${plan.on_sale ? 'Take off sale' : 'Put on sale'}: ${plan.name}`}
                      disabled={sale.isPending}
                      onClick={() => sale.mutate({ code: plan.code, fields: { ...plan, on_sale: !plan.on_sale } })}
                    >
                      {plan.on_sale ? 'Take off sale' : 'Put on sale'}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {sale.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {sale.error.message}
        </p>
      )}
      <Button type="button" variant="outline" onClick={() => setEditing({ plan: null, draft: planDraft() })}>
        New plan
      </Button>
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[85dvh] grid-cols-1 overflow-y-auto sm:max-w-md">
          {editing && (
            <PlanForm
              // A copy made from inside the form starts it over
              key={editing.plan?.code ?? 'new'}
              editing={editing}
              onDuplicate={(plan) => setEditing({ plan: null, draft: copyDraft(plan) })}
              onClose={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface PlanFormProps {
  editing: Editing
  onDuplicate: (plan: AdminPlan) => void
  onClose: () => void
}

const NUMBER_FIELDS = [
  { name: 'price', label: 'Price a month, IVA included' },
  { name: 'setup_price', label: 'Setup, once' },
  { name: 'messages_per_month', label: 'Agent messages a month' },
  { name: 'seats', label: 'People' },
  { name: 'ai_budget_usd', label: 'AI budget a month (US$)' },
] as const

function PlanForm({ editing: { plan, draft: initial }, onDuplicate, onClose }: PlanFormProps) {
  const [draft, setDraft] = useState(initial)
  const [problem, setProblem] = useState<string>()
  const save = useSavePlan()

  const set = (changes: Partial<PlanDraft>) => setDraft((current) => ({ ...current, ...changes }))

  function submit() {
    const fields = planFields(draft)
    if (typeof fields === 'string') return setProblem(fields)
    if (!plan && !isPlanCode(draft.code)) return setProblem('A code is small letters, numbers and dashes.')
    setProblem(undefined)
    save.mutate({ code: plan?.code ?? draft.code, isNew: !plan, fields }, { onSuccess: onClose })
  }

  return (
    <DialogView
      title={plan ? `Edit ${plan.name}` : 'New plan'}
      description={
        plan && plan.businesses > 0
          ? `Businesses on it: ${plan.businesses}. So it can only get better: a higher price, fewer messages or people, a smaller AI budget, a module taken away or asking for a card are refused. Duplicate it for that, and take this one off sale.`
          : 'What it costs and what it gives.'
      }
      onCancel={onClose}
      error={problem ?? save.error?.message}
      submit={{ label: 'Save', pendingLabel: 'Saving…', isPending: save.isPending, onSubmit: submit }}
    >
      {plan && plan.businesses > 0 && (
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => onDuplicate(plan)}>
          Duplicate
        </Button>
      )}
      {!plan && (
        <FormField id="plan-code" label="Code" hint="Never changes">
          <Input
            id="plan-code"
            aria-describedby="plan-code-note"
            maxLength={40}
            value={draft.code}
            onChange={(event) => set({ code: event.target.value })}
          />
        </FormField>
      )}
      <FormField id="plan-name" label="Name">
        <Input id="plan-name" maxLength={100} value={draft.name} onChange={(event) => set({ name: event.target.value })} />
      </FormField>
      <div className="field-grid grid-cols-2">
        {NUMBER_FIELDS.map(({ name, label }) => (
          <FormField key={name} id={`plan-${name}`} label={label}>
            <Input
              id={`plan-${name}`}
              inputMode="decimal"
              value={draft[name]}
              onChange={(event) => set({ [name]: event.target.value })}
            />
          </FormField>
        ))}
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-body-sm font-medium">Modules</legend>
        {BUSINESS_MODULES.map(({ value, label }) => (
          <Choice
            key={value}
            id={`plan-module-${value}`}
            label={label}
            checked={draft.modules.includes(value)}
            onChange={(checked) =>
              set({ modules: checked ? [...draft.modules, value] : draft.modules.filter((each) => each !== value) })
            }
          />
        ))}
      </fieldset>
      <Choice
        id="plan-card"
        label="Needs a payment method at Meta"
        checked={draft.requires_meta_card}
        onChange={(requires_meta_card) => set({ requires_meta_card })}
      />
      <Choice
        id="plan-featured"
        label="Shown as the most popular"
        checked={draft.featured}
        onChange={(featured) => set({ featured })}
      />
      <Choice
        id="plan-contact"
        label="Sold by contact: no price shown, nothing to pay"
        checked={draft.contact_only}
        onChange={(contact_only) => set({ contact_only })}
      />
      <Choice
        id="plan-coming-soon"
        label="Coming soon, only if sold by contact"
        checked={draft.coming_soon}
        onChange={(coming_soon) => set({ coming_soon })}
      />
      <Choice id="plan-on-sale" label="On sale" checked={draft.on_sale} onChange={(on_sale) => set({ on_sale })} />
    </DialogView>
  )
}

interface ChoiceProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function Choice({ id, label, checked, onChange }: ChoiceProps) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  )
}

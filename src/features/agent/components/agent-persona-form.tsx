import { useSuspenseQuery } from '@tanstack/react-query'
import { useId, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { cn } from '@/shared/lib/utils'

import { useChangeAgentSettings } from '../api/agent-mutations'
import { agentQueries } from '../api/agent-queries'
import {
  AGENT_LANGUAGE_LABELS,
  AGENT_TEXT_LIMITS,
  AGENT_TONE_LABELS,
  type AgentSettings,
} from '../model/agent-settings'

type Text = keyof typeof AGENT_TEXT_LIMITS
// The texts as typed: "" for none
type PersonaValues = Pick<AgentSettings, 'tone' | 'language'> & Record<Text, string>
type FieldErrors = Partial<Record<Text, string>>

const TEXTS: { field: Text; label: string; placeholder: string; hint: string; rows?: number }[] = [
  { field: 'name', label: 'Name', placeholder: 'Lucía', hint: 'What it calls itself. Empty: the business’s assistant.' },
  {
    field: 'greeting',
    label: 'Greeting',
    placeholder: '¡Hola! Bienvenido a Dulce Sabor, ¿en qué te ayudo?',
    hint: 'What its first reply of a conversation says, in the client’s language.',
    rows: 3,
  },
  {
    field: 'handoff_rules',
    label: 'Also hand the chat to your team when',
    placeholder: 'A client complains about an order, or asks for a price for more than 50 people.',
    hint: 'It always does when a client asks for a person or it can’t help.',
    rows: 3,
  },
]

function valuesOf(settings: AgentSettings): PersonaValues {
  const { tone, language, name, greeting, handoff_rules } = settings
  return { tone, language, name: name ?? '', greeting: greeting ?? '', handoff_rules: handoff_rules ?? '' }
}

// How the agent writes: its name, tone, language, greeting and when else it hands off. Saved together, with
// when it answers as the server has it
export function AgentPersonaForm() {
  const { data: settings } = useSuspenseQuery(agentQueries.settings())
  const [values, setValues] = useState(() => valuesOf(settings))
  const [errors, setErrors] = useState<FieldErrors>({})
  const change = useChangeAgentSettings()
  const id = useId()
  const saved = valuesOf(settings)
  const isSaved = (Object.keys(saved) as (keyof PersonaValues)[]).every((key) => values[key] === saved[key])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})
    const blankIsNone = (text: string) => text.trim() || null
    change.mutate(
      {
        ...settings,
        ...values,
        name: blankIsNone(values.name),
        greeting: blankIsNone(values.greeting),
        handoff_rules: blankIsNone(values.handoff_rules),
      },
      {
        onSuccess: (stored) => {
          setValues(valuesOf(stored))
          toast.success('Saved: Urpi writes like this from its next reply.')
        },
        onError: (error) => {
          if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
          else toast.error(error.message)
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <LabelledSelect
          id={`${id}-tone`}
          label="Tone"
          value={values.tone}
          options={AGENT_TONE_LABELS}
          onChange={(tone) => setValues({ ...values, tone })}
        />
        <LabelledSelect
          id={`${id}-language`}
          label="Starts in"
          value={values.language}
          options={AGENT_LANGUAGE_LABELS}
          onChange={(language) => setValues({ ...values, language })}
        />
      </div>
      <p className="-mt-2 text-body-sm text-muted-foreground">
        Urpi answers each client in the language they write; it starts in this one.
      </p>
      {TEXTS.map(({ field, label, placeholder, hint, rows }) => {
        const error = errors[field]
        const props = {
          id: `${id}-${field}`,
          value: values[field],
          maxLength: AGENT_TEXT_LIMITS[field],
          placeholder,
          onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setValues({ ...values, [field]: event.target.value }),
          'aria-invalid': Boolean(error),
          'aria-describedby': `${id}-${field}-hint`,
        }
        return (
          <div key={field} className="flex flex-col gap-1">
            <Label htmlFor={props.id}>{label}</Label>
            {rows ? <Textarea rows={rows} {...props} /> : <Input {...props} />}
            <p id={`${id}-${field}-hint`} className={cn('text-body-sm', error ? 'text-destructive' : 'text-muted-foreground')}>
              {error ?? hint}
            </p>
          </div>
        )
      })}
      <Button type="submit" className="self-start" disabled={isSaved || change.isPending}>
        {change.isPending ? 'Saving…' : 'Save'}
      </Button>
    </form>
  )
}

interface LabelledSelectProps<Value extends string> {
  id: string
  label: string
  value: Value
  options: Record<Value, string> // the labels, in the order they're offered
  onChange: (value: Value) => void
}

function LabelledSelect<Value extends string>({ id, label, value, options, onChange }: LabelledSelectProps<Value>) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(picked) => onChange(picked as Value)}>
        <SelectTrigger id={id} className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries<string>(options).map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

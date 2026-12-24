import { PlusIcon, Trash2Icon } from 'lucide-react'

import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'

import { IVA_OPTIONS } from '../model/invoicing'
import { newLine, type LineDraft } from '../model/lines'

interface InvoiceLinesProps {
  lines: LineDraft[]
  ivaRate: number // a new line's
  onChange: (lines: LineDraft[]) => void
}

// What is sold, line by line, each priced before IVA
export function InvoiceLines({ lines, ivaRate, onChange }: InvoiceLinesProps) {
  const set = (key: string, values: Partial<LineDraft>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...values } : line)))

  return (
    <div className="flex flex-col items-start gap-2">
      <ul className="flex w-full flex-col gap-2">
        {lines.map((line, index) => (
          <li key={line.key} className="flex flex-col gap-2 rounded-lg border p-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <FormField id={`line-${line.key}`} label={`Line ${index + 1}`}>
                  <Input
                    id={`line-${line.key}`}
                    maxLength={300}
                    value={line.description}
                    onChange={(event) => set(line.key, { description: event.target.value })}
                  />
                </FormField>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove line ${index + 1}`}
                onClick={() => onChange(lines.filter((other) => other.key !== line.key))}
              >
                <Trash2Icon aria-hidden="true" />
              </Button>
            </div>
            <div className="field-grid grid-cols-3">
              <FormField id={`quantity-${line.key}`} label="Quantity">
                <Input
                  id={`quantity-${line.key}`}
                  inputMode="decimal"
                  value={line.quantity}
                  onChange={(event) => set(line.key, { quantity: event.target.value })}
                />
              </FormField>
              <FormField id={`price-${line.key}`} label="Price, before IVA">
                <Input
                  id={`price-${line.key}`}
                  inputMode="decimal"
                  value={line.unit_price}
                  onChange={(event) => set(line.key, { unit_price: event.target.value })}
                />
              </FormField>
              <LabelledSelect
                id={`iva-${line.key}`}
                label="IVA"
                className="w-full"
                value={line.iva_rate}
                options={IVA_OPTIONS}
                onChange={(iva_rate) => set(line.key, { iva_rate })}
              />
            </div>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...lines, newLine(ivaRate)])}>
        <PlusIcon aria-hidden="true" />
        Add a line
      </Button>
    </div>
  )
}

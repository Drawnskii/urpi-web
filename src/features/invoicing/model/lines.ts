import { isAmount, normalizeAmount } from '@/shared/lib'

import type { InvoiceLine } from './invoicing'

// A line as it is typed
export interface LineDraft {
  key: string
  description: string
  quantity: string
  unit_price: string
  iva_rate: string
}

export function newLine(ivaRate: number): LineDraft {
  return { key: crypto.randomUUID(), description: '', quantity: '1', unit_price: '', iva_rate: String(ivaRate) }
}

// What stops these lines from being sent, or nothing
export function checkLines(lines: LineDraft[]) {
  if (lines.length === 0) return 'Add a line'
  for (const [index, { description, quantity, unit_price }] of lines.entries()) {
    const line = `Line ${index + 1}:`
    if (!description.trim()) return `${line} say what was sold`
    const count = normalizeAmount(quantity)
    if (!isAmount(count) || Number(count) === 0) return `${line} the quantity is a number above zero`
    if (!isAmount(normalizeAmount(unit_price))) return `${line} the price is an amount, like 12.50`
  }
  return undefined
}

export function lineInputs(lines: LineDraft[]): InvoiceLine[] {
  return lines.map(({ description, quantity, unit_price, iva_rate }) => ({
    description: description.trim(),
    quantity: normalizeAmount(quantity),
    unit_price: normalizeAmount(unit_price),
    iva_rate: Number(iva_rate),
  }))
}

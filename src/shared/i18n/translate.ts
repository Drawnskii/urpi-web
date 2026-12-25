// The app's words. Code says them in English, which is also their key; es/ holds the Spanish, and a
// message without one doesn't type-check
import { createElement, Fragment, type ReactNode } from 'react'

import { formatCount } from '@/shared/lib/format-count'

import { es } from './es'
import { currentLanguage } from './language'

// Two English texts that read the same but not in Spanish are told apart by a note: "Open##verb"
export type Message = keyof typeof es

type Values = Record<string, string | number>

const PLACEHOLDER = /\{(\w+)\}/g

function wording(message: Message): string {
  return currentLanguage() === 'es' ? es[message] : message.replace(/##.*$/, '')
}

// t('Hello {name}', { name }): the placeholders filled in
export function t(message: Message, values?: Values) {
  const text = wording(message)
  if (!values) return text
  return text.replace(PLACEHOLDER, (written, name: string) => String(values[name] ?? written))
}

// tn(total, '{count} chat', '{count} chats'): the singular or the plural, {count} written as a number
export function tn(count: number, one: Message, other: Message, values?: Values) {
  return t(count === 1 ? one : other, { count: formatCount(count), ...values })
}

// A sentence with elements inside it: tx('Read the {terms} first', { terms: <Link/> })
export function tx(message: Message, nodes: Record<string, ReactNode>) {
  // split() with a capture group: the text and the placeholders' names take turns
  const parts = wording(message).split(PLACEHOLDER)
  return createElement(Fragment, null, ...parts.map((part, index) => (index % 2 ? nodes[part] : part)))
}

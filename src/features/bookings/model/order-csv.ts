import { t } from '@/shared/i18n'

import { clientLabel } from './appointment-status'
import { ORDER_PAYMENT_LABELS, ORDER_STATUS_LABELS, orderItemsLabel, type ListedOrder } from './booking'

const HEADER = [
  t('Order'),
  t('Client'),
  t('Phone'),
  t('Status'),
  t('Fulfillment'),
  t('Address'),
  t('Items'),
  t('Subtotal'),
  t('Delivery fee'),
  t('Discount'),
  t('Total'),
  t('Currency'),
  t('Payment'),
  t('Amount paid'),
  t('Due'),
  t('Created'),
  t('Notes'),
]

// "2026-12-05 14:30" in the viewer's time zone: a spreadsheet reads it as a date
function localDateTime(iso: string) {
  const date = new Date(iso)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// A spreadsheet runs a cell that starts with one of these as a formula (a client's name is theirs to choose): an
// apostrophe makes it text. A phone number, "+593…", is only a number
const FORMULA_START = /^[=+\-@\t\r]/
const SIGNED_NUMBER = /^[+-]\d[\d ]*$/

function cell(value: string) {
  const text = FORMULA_START.test(value) && !SIGNED_NUMBER.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

// The orders as a CSV a spreadsheet opens: one row each, the total a plain number (empty while a price is to be
// confirmed). The BOM makes Excel read it as UTF-8
export function ordersCsv(orders: readonly ListedOrder[]) {
  const rows = orders.map((order) => [
    order.order_number,
    clientLabel(order),
    order.client_phone_number ?? '',
    ORDER_STATUS_LABELS[order.status],
    order.fulfillment === 'DELIVERY' ? t('Delivery') : t('Pickup'),
    order.delivery_address ?? '',
    orderItemsLabel(order),
    order.subtotal ?? '',
    order.delivery_fee,
    order.discount,
    order.total ?? '',
    order.currency ?? '',
    ORDER_PAYMENT_LABELS[order.payment_status],
    order.amount_paid,
    localDateTime(order.due_at),
    localDateTime(order.created_at),
    order.notes ?? '',
  ])
  const lines = [HEADER, ...rows].map((row) => row.map((value) => cell(String(value))).join(','))
  return `﻿${lines.join('\r\n')}\r\n`
}

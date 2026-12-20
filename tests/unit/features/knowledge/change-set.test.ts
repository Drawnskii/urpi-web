import { describe, expect, it } from 'vitest'

import { reviewOf } from '@/features/knowledge/model/change-set'
import { formatMoney } from '@/shared/lib'
import type { CatalogItem, KnowledgeDocument, ProposedChanges } from '@/features/knowledge/model/knowledge'

const cake: CatalogItem = {
  id: 'i1',
  type: 'PRODUCT',
  name: 'Torta de chocolate',
  category: null,
  description: null,
  price: '18.00',
  currency: 'USD',
  unit: null,
  duration_minutes: null,
  stock: 3,
  is_available: true,
  attributes: {},
  options: [],
  updated_at: '2026-12-05T10:00:00Z',
}
const alfajores: CatalogItem = { ...cake, id: 'i2', name: 'Alfajores', price: '6.50', stock: null }

const document: KnowledgeDocument = {
  profile: { description: 'Panadería', city: null } as KnowledgeDocument['profile'],
  weekly_hours: [
    { day: 1, start: '09:00:00', end: '13:00:00' },
    { day: 2, start: '09:00:00', end: '13:00:00' },
  ],
  products: [cake, alfajores],
  services: [],
  entries: [{ id: 'e1', kind: 'FAQ', topic: 'Delivery', content: 'Sí', position: 0, updated_at: '2026-12-05T10:00:00Z' }],
  pending_change_sets: 1,
  chunks_pending_embedding: 0,
}

const usd = (amount: string) => formatMoney(amount, 'USD') // as the viewer's locale writes it

function review(changes: Partial<ProposedChanges>) {
  return reviewOf(
    { changes: { profile: {}, weekly_hours: null, items: [], entries: [], business: null, classes: [], payment_methods: [], payment_hours: null, ...changes } },
    document,
  )
}

describe('reviewOf', () => {
  it('shows a price change against the price now, and a removal by the name it had', () => {
    const { items } = review({
      items: [
        { op: 'UPDATE', item_id: 'i1', fields: ['price'], price: '20.00', currency: null },
        { op: 'DELETE', item_id: 'i2', fields: [], name: 'Alfajores' },
      ],
    })

    expect(items).toEqual([
      { op: 'CHANGE', title: 'Torta de chocolate', details: [{ label: 'Price', before: usd('18.00'), after: usd('20.00') }] },
      { op: 'REMOVE', title: 'Alfajores', details: [] },
    ])
  })

  it('shows what an item that is new would have, and leaves out what it leaves empty', () => {
    const { items } = review({
      items: [{ op: 'CREATE', type: 'SERVICE', fields: [], name: 'Corte', price: '10.00', currency: 'USD', duration_minutes: 45, stock: null }],
    })

    expect(items).toEqual([
      {
        op: 'NEW',
        title: 'Service: Corte',
        details: [
          { label: 'Price', after: usd('10.00') },
          { label: 'Length', after: '45 min' },
        ],
      },
    ])
  })

  it('tells a field cleared from one left alone', () => {
    const { items } = review({ items: [{ op: 'UPDATE', item_id: 'i1', fields: ['price', 'stock'], price: null, currency: null, stock: null }] })

    expect(items[0].details).toEqual([
      { label: 'Price', before: usd('18.00'), after: 'On request' },
      { label: 'In stock', before: '3', after: 'Not counted' },
    ])
  })

  it('names an item or an entry that is gone instead of failing', () => {
    const { items, entries } = review({
      items: [{ op: 'UPDATE', item_id: 'zzz', fields: ['price'], price: '1.00' }],
      entries: [{ op: 'DELETE', entry_id: 'zzz' }],
    })

    expect(items[0].title).toBe('An item that is no longer there')
    expect(entries[0]).toEqual({ op: 'REMOVE', title: '', details: [] })
  })

  it('shows a profile field against what it holds, and one emptied as none', () => {
    const { profile } = review({ profile: { description: 'Panadería artesanal', city: 'Quito', address: null } })

    expect(profile.map((row) => row.details[0])).toEqual([
      { label: 'About the business', before: 'Panadería', after: 'Panadería artesanal' },
      { label: 'Address', before: 'None', after: 'None' },
      { label: 'City', before: 'None', after: 'Quito' },
    ])
  })

  it('shows only the days whose hours change, and nothing when the week stays', () => {
    const { hours } = review({
      weekly_hours: [
        { day: 1, start: '09:00', end: '13:00' },
        { day: 2, start: '10:00', end: '14:00' },
        { day: 3, start: '09:00', end: '13:00' },
      ],
    })

    expect(hours).toEqual([
      {
        op: 'CHANGE',
        title: 'The week',
        details: [
          { label: 'Tuesday', before: '09:00–13:00', after: '10:00–14:00' },
          { label: 'Wednesday', before: 'Closed', after: '09:00–13:00' },
        ],
      },
    ])
    expect(review({ weekly_hours: [{ day: 1, start: '09:00', end: '13:00' }, { day: 2, start: '09:00', end: '13:00' }] }).hours).toEqual([])
    expect(review({}).hours).toEqual([])
  })

  it('shows an entry’s new answer against the one it has', () => {
    const { entries } = review({
      entries: [
        { op: 'UPDATE', entry_id: 'e1', content: 'Sólo en el norte' },
        { op: 'CREATE', kind: 'POLICY', topic: 'Refunds', content: 'Within 7 days' },
      ],
    })

    expect(entries).toEqual([
      { op: 'CHANGE', title: 'Delivery', details: [{ label: 'Answer', before: 'Sí', after: 'Sólo en el norte' }] },
      {
        op: 'NEW',
        title: 'Refunds',
        details: [
          { label: 'Kind', after: 'Policy' },
          { label: 'Answer', after: 'Within 7 days' },
        ],
      },
    ])
  })

  it('shows the kind of business a document proposes: the type, the modules it turns on and why', () => {
    const { business } = review({
      business: { business_type: 'CLASSES', modules: ['ORDERS'], reasoning: 'Dan clases de baile y venden ropa' },
    })

    expect(business).toEqual([
      {
        op: 'CHANGE',
        title: 'Kind of business',
        details: [
          { label: 'Type', after: 'Classes and courses' },
          { label: 'Turns on', after: 'Orders' },
          { label: 'Why', after: 'Dan clases de baile y venden ropa' },
        ],
      },
    ])
    expect(review({}).business).toEqual([])
  })

  it('shows the classes of a timetable and a plan, in the words of the people who run them', () => {
    const { classes } = review({
      classes: [
        { record: 'TYPE', op: 'CREATE', label: 'Bachata', values: { name: 'Bachata', description: 'Social' }, before: {} },
        {
          record: 'SLOT',
          op: 'CREATE',
          label: 'Bachata · Monday 19:00',
          values: { class_type: 'Bachata', weekday: 1, start: '19:00', end: '20:00', teacher: 'Ana' },
          before: {},
        },
        {
          record: 'PLAN',
          op: 'CREATE',
          label: '4 días',
          values: { name: '4 días', kind: 'FIXED_SLOTS', period: 'MONTH', price: '45.00', slots_per_week: 4, class_types: ['Bachata'] },
          before: {},
        },
      ],
    })

    expect(classes.map(({ op, title }) => [op, title])).toEqual([
      ['NEW', 'Class type: Bachata'],
      ['NEW', 'Class: Bachata · Monday 19:00'],
      ['NEW', 'Plan: 4 días'],
    ])
    expect(classes[0].details).toEqual([{ label: 'Description', after: 'Social' }])
    expect(classes[1].details).toEqual([
      { label: 'Class type', after: 'Bachata' },
      { label: 'Day', after: 'Monday' },
      { label: 'Starts', after: '19:00' },
      { label: 'Ends', after: '20:00' },
      { label: 'Teacher', after: 'Ana' },
      { label: 'Seats', after: 'Not in the document: 10 until you set them' },
    ])
    expect(classes[2].details).toEqual([
      { label: 'Kind', after: 'Fixed classes' },
      { label: 'Period', after: 'Month' },
      { label: 'Price', after: usd('45.00') },
      { label: 'Classes a week', after: '4' },
      { label: 'Classes allowed', after: 'Bachata' },
    ])
  })

  it('shows a class that changes against what it was, and one switched off by its name', () => {
    const { classes } = review({
      classes: [
        {
          record: 'PLAN',
          op: 'UPDATE',
          record_id: 'p1',
          label: '4 días',
          values: { price: '50.00' },
          before: { price: '45.00' },
        },
        { record: 'SLOT', op: 'DELETE', record_id: 's1', label: 'Salsa · Friday 19:00', values: {}, before: {} },
      ],
    })

    expect(classes).toEqual([
      { op: 'CHANGE', title: 'Plan: 4 días', details: [{ label: 'Price', before: usd('45.00'), after: usd('50.00') }] },
      { op: 'OFF', title: 'Class: Salsa · Friday 19:00', details: [] },
    ])
  })

  it('shows how the business would be paid, field by field, and the time to pay against what it is', () => {
    const { payments } = review({
      payment_methods: [
        {
          op: 'CREATE',
          label: 'Banco Pichincha',
          values: { kind: 'BANK_ACCOUNT', label: 'Banco Pichincha', bank: 'Banco Pichincha', account_number: '2200123456' },
          before: {},
        },
        { op: 'UPDATE', method_id: 'm1', label: 'DeUna', values: { link: 'https://deuna.app/y' }, before: { link: 'https://deuna.app/x' } },
        { op: 'DELETE', method_id: 'm2', label: 'Vieja', values: {}, before: {} },
      ],
      payment_hours: { values: { enrollment_hold_hours: 12 }, before: { enrollment_hold_hours: 24 } },
    })

    expect(payments).toEqual([
      {
        op: 'NEW',
        title: 'Payment method: Banco Pichincha',
        details: [
          { label: 'Kind', after: 'Bank account' },
          { label: 'Bank', after: 'Banco Pichincha' },
          { label: 'Number', after: '2200123456' },
        ],
      },
      {
        op: 'CHANGE',
        title: 'Payment method: DeUna',
        details: [{ label: 'Link', before: 'https://deuna.app/x', after: 'https://deuna.app/y' }],
      },
      { op: 'OFF', title: 'Payment method: Vieja', details: [] },
      { op: 'CHANGE', title: 'Time to pay', details: [{ label: 'Hours to pay to keep seats', before: '24', after: '12' }] },
    ])
    expect(review({}).payments).toEqual([])
  })
})

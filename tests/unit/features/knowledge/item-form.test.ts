import { describe, expect, it } from 'vitest'

import {
  addItemInput,
  checkItem,
  checkPrice,
  checkStock,
  emptyItem,
  itemChanges,
  itemDraftOf,
  priceInput,
  stockInput,
} from '@/features/knowledge/model/item-form'
import type { CatalogItem } from '@/features/knowledge/model/knowledge'

const bread: CatalogItem = {
  id: 'i1',
  type: 'PRODUCT',
  name: 'Pan',
  category: 'Panes',
  description: null,
  price: '1.50',
  currency: 'USD',
  unit: 'unidad',
  duration_minutes: null,
  stock: 12,
  is_available: true,
  attributes: {},
  updated_at: '2026-12-05T10:00:00Z',
}
const haircut: CatalogItem = { ...bread, id: 'i2', type: 'SERVICE', name: 'Corte', price: null, currency: null, unit: null, duration_minutes: 45, stock: null }

describe('the item form', () => {
  it('starts available, in dollars, with no price: on request', () => {
    expect(emptyItem('PRODUCT')).toMatchObject({ type: 'PRODUCT', name: '', price: '', currency: 'USD', is_available: true })
  })

  it('holds an item as text, empty for none', () => {
    expect(itemDraftOf(bread)).toMatchObject({ price: '1.50', stock: '12', duration: '', category: 'Panes', description: '' })
    expect(itemDraftOf(haircut)).toMatchObject({ price: '', stock: '', duration: '45' })
  })

  it('needs a name, and a price, a length and a stock only when they are written', () => {
    expect(checkItem(emptyItem('PRODUCT'))).toEqual({ name: 'Required' })
    expect(checkItem({ ...itemDraftOf(bread), name: 'x'.repeat(201) })).toEqual({ name: 'At most 200 characters' })
    expect(checkItem(itemDraftOf(bread))).toEqual({})
    expect(checkItem({ ...itemDraftOf(haircut), duration: '0' })).toEqual({ duration: 'Minutes, more than 0' })
    expect(checkItem({ ...itemDraftOf(bread), price: '1,5', currency: 'us' })).toEqual({ currency: 'Three letters, like USD' })
  })

  it('reads prices and stocks: a comma is a point, two decimals at most, whole units', () => {
    expect([checkPrice(''), checkPrice('12,50'), checkPrice('3')]).toEqual([undefined, undefined, undefined])
    expect([checkPrice('1.234'), checkPrice('-1'), checkPrice('abc')]).toEqual(['A price like 12.50', 'A price like 12.50', 'A price like 12.50'])
    expect([checkStock(''), checkStock('0'), checkStock('2.5'), checkStock('-1')]).toEqual([undefined, undefined, 'A whole number', 'A whole number'])
  })

  it('takes the currency away with the price, and brings one with it', () => {
    expect(priceInput('', 'USD')).toEqual({ price: null, currency: null })
    expect(priceInput(' 3,5 ', null)).toEqual({ price: '3.5', currency: 'USD' })
    expect(priceInput('3', 'eur')).toEqual({ price: '3', currency: 'EUR' })
    expect([stockInput(''), stockInput(' 7 ')]).toEqual([null, 7])
  })

  it('sends a new product with its stock and a new service with its length, never the other', () => {
    expect(addItemInput({ ...emptyItem('PRODUCT'), name: ' Pan ', stock: '5', duration: '30' })).toMatchObject({
      type: 'PRODUCT',
      name: 'Pan',
      stock: 5,
      duration_minutes: null,
      price: null,
      currency: null,
    })
    expect(addItemInput({ ...emptyItem('SERVICE'), name: 'Corte', stock: '5', duration: '30', price: '10' })).toMatchObject({
      type: 'SERVICE',
      stock: null,
      duration_minutes: 30,
      price: '10',
      currency: 'USD',
    })
  })

  it('sends only what changed, and nothing when nothing did', () => {
    const draft = itemDraftOf(bread)

    expect(itemChanges(bread, draft)).toBeUndefined()
    expect(itemChanges(bread, { ...draft, price: '1.75', is_available: false })).toEqual({ price: '1.75', is_available: false })
    expect(itemChanges(bread, { ...draft, price: '' })).toEqual({ price: null, currency: null })
    expect(itemChanges(bread, { ...draft, stock: '' })).toEqual({ stock: null })
    expect(itemChanges(bread, { ...draft, description: ' Del día ' })).toEqual({ description: 'Del día' })
  })
})

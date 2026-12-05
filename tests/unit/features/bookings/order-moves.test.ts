import { describe, expect, it } from 'vitest'

import {
  MOVES_NEEDING_A_REASON,
  ORDER_MOVES,
  orderMoveLabel,
  orderStatusVariant,
  type OrderStatus,
} from '@/features/bookings/model/booking'

describe('the moves of an order', () => {
  it('mirror the backend’s: forward one step or more, cancelled until it is handed over, nothing once over', () => {
    expect(ORDER_MOVES).toEqual({
      PLACED: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
      ACCEPTED: ['IN_PROGRESS', 'READY', 'CANCELLED'],
      IN_PROGRESS: ['READY', 'CANCELLED'],
      READY: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      CANCELLED: [],
      REJECTED: [],
    })
  })

  it('ask why to reject or cancel, and only those', () => {
    const asking = (Object.keys(ORDER_MOVES) as OrderStatus[]).filter((status) => MOVES_NEEDING_A_REASON.includes(status))

    expect(asking).toEqual(['CANCELLED', 'REJECTED'])
  })

  it('name the hand-over by how it is made', () => {
    expect(orderMoveLabel('COMPLETED', 'PICKUP')).toBe('Mark picked up')
    expect(orderMoveLabel('COMPLETED', 'DELIVERY')).toBe('Mark delivered')
    expect(orderMoveLabel('ACCEPTED', 'PICKUP')).toBe('Accept')
  })

  it('show a placed order as the one waiting for the business, and the failed ones in red', () => {
    expect(orderStatusVariant('PLACED')).toBe('default')
    expect(['CANCELLED', 'REJECTED'].map((s) => orderStatusVariant(s as OrderStatus))).toEqual(['destructive', 'destructive'])
    expect(['ACCEPTED', 'IN_PROGRESS', 'READY'].map((s) => orderStatusVariant(s as OrderStatus))).toEqual(['secondary', 'secondary', 'secondary'])
    expect(orderStatusVariant('COMPLETED')).toBe('outline')
  })
})

import { describe, expect, it } from 'vitest'

import { appointmentTone, attendanceOf, clientLabel, hasStarted } from '@/features/bookings/model/appointment-status'

describe('how an appointment is told', () => {
  it('is colored by its status, and a booked one by whether the client is coming', () => {
    expect(appointmentTone({ status: 'BOOKED', confirmation: 'WAITING' })).toBe('waiting')
    expect(appointmentTone({ status: 'BOOKED', confirmation: 'CONFIRMED' })).toBe('coming')
    expect(appointmentTone({ status: 'BOOKED', confirmation: 'NO_REPLY' })).toBe('waiting')
    expect(appointmentTone({ status: 'COMPLETED', confirmation: 'WAITING' })).toBe('completed')
    expect(appointmentTone({ status: 'NO_SHOW', confirmation: 'WAITING' })).toBe('no-show')
    expect(appointmentTone({ status: 'CANCELLED', confirmation: 'WAITING' })).toBe('cancelled')
  })

  it('names a client by name, else number, else says it is unknown', () => {
    expect(clientLabel({ client_name: 'Marta', client_phone_number: '+593971111111' })).toBe('Marta')
    expect(clientLabel({ client_name: null, client_phone_number: '+593971111111' })).toBe('+593971111111')
    expect(clientLabel({ client_name: null, client_phone_number: null })).toBe('Unknown client')
  })
})

describe('the no-show rate', () => {
  it('counts the closed ones only', () => {
    const rows = [{ status: 'COMPLETED' }, { status: 'COMPLETED' }, { status: 'COMPLETED' }, { status: 'NO_SHOW' }, { status: 'BOOKED' }, { status: 'CANCELLED' }] as const

    expect(attendanceOf([...rows])).toEqual({ completed: 3, noShows: 1, noShowPercent: 25 })
  })

  it('has none while nothing is closed', () => {
    expect(attendanceOf([{ status: 'BOOKED' }]).noShowPercent).toBeNull()
  })
})

describe('whether an appointment started', () => {
  // 15:00 UTC is 10:00 in Guayaquil (UTC-5, no daylight saving)
  const now = new Date('2026-12-05T15:00:00Z')

  it('reads now in the business’s own zone, not the browser’s', () => {
    expect(hasStarted({ day: '2026-12-05', start: '09:59:00' }, 'America/Guayaquil', now)).toBe(true)
    expect(hasStarted({ day: '2026-12-05', start: '10:01:00' }, 'America/Guayaquil', now)).toBe(false)
    expect(hasStarted({ day: '2026-12-05', start: '10:01:00' }, 'Asia/Tokyo', now)).toBe(true) // 00:00 on the 6th there
  })

  it('has not started on a later day', () => {
    expect(hasStarted({ day: '2026-12-06', start: '00:00:00' }, 'America/Guayaquil', now)).toBe(false)
  })
})

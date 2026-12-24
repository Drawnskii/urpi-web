import { describe, expect, it } from 'vitest'

import { buyerInput, checkBuyer, emptyBuyer } from '@/features/billing/model/buyer'

describe('checkBuyer', () => {
  it('asks each identification for its shape', () => {
    const buyer = { ...emptyBuyer, name: 'Ana Vera' }
    expect(checkBuyer({ ...buyer, identification: '1710034065001' })).toEqual({})
    expect(checkBuyer({ ...buyer, identification: '1710034065000' }).identification).toBeDefined()
    expect(checkBuyer({ ...buyer, id_type: 'CEDULA', identification: '171003406' }).identification).toBeDefined()
    expect(checkBuyer({ ...buyer, id_type: 'PASSPORT', identification: 'AB123456' })).toEqual({})
  })

  it('asks consumidor final for nothing but a real email', () => {
    expect(checkBuyer({ ...emptyBuyer, id_type: 'FINAL_CONSUMER' })).toEqual({})
    expect(checkBuyer({ ...emptyBuyer, id_type: 'FINAL_CONSUMER', email: 'ana' }).email).toBeDefined()
  })
})

describe('buyerInput', () => {
  it('trims, and sends nothing for what was left empty', () => {
    const typed = { ...emptyBuyer, identification: ' 1710034065001 ', name: ' Ana ', address: '  ', email: '' }
    expect(buyerInput(typed)).toEqual({ id_type: 'RUC', identification: '1710034065001', name: 'Ana', address: null, email: null })
  })

  it('drops what consumidor final has no use for', () => {
    const typed = { ...emptyBuyer, identification: '1710034065001', name: 'Ana', address: 'Quito' }
    expect(buyerInput({ ...typed, id_type: 'FINAL_CONSUMER' })).toEqual({
      id_type: 'FINAL_CONSUMER',
      identification: '',
      name: '',
      address: null,
      email: null,
    })
  })
})

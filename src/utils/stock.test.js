import { describe, it, expect } from 'vitest'
import { hayStock, esStockCritico, validarStock } from './stock'

describe('hayStock', () => {
  it('responde false si el producto tiene stock 0', () => {
    expect(hayStock({ stock: 0 })).toBe(false)
  })
})

describe('esStockCritico', () => {
  it('marca como crítico un producto con 2 unidades', () => {
    expect(esStockCritico({ stock: 2 })).toBe(true)
  })
})
describe('validarStock', () => {
  it('acepta enteros de 0 a 100000', () => {
    expect(validarStock('0')).toBe('')
    expect(validarStock('12')).toBe('')
    expect(validarStock('100000')).toBe('')
  })

  it('rechaza vacío, negativos, decimales y valores sobre el máximo', () => {
    for (const valor of ['', '-1', '2.5', 'abc', '100001']) {
      expect(validarStock(valor)).not.toBe('')
    }
  })
})

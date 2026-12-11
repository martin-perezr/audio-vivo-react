import { describe, it, expect } from 'vitest'
import { esOferta, porcentajeDescuento } from './ofertas'
describe('esOferta', () => {
  it('es oferta solo si el precio anterior es mayor que el actual', () => {
    expect(esOferta({ precio: 80000, precioAnterior: 100000 })).toBe(true)
    expect(esOferta({ precio: 80000, precioAnterior: 80000 })).toBe(false)
    expect(esOferta({ precio: 80000, precioAnterior: null })).toBe(false)
    expect(esOferta({ precio: 80000 })).toBe(false)
  })
})
describe('porcentajeDescuento', () => {
  it('redondea el descuento al entero más cercano', () => {
    expect(porcentajeDescuento({ precio: 80000, precioAnterior: 100000 })).toBe(20)
    expect(porcentajeDescuento({ precio: 79990, precioAnterior: 99990 })).toBe(20)
  })
})

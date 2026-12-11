import { describe, it, expect } from 'vitest'
import { resumenCliente } from './historial'
describe('resumenCliente', () => {
  it('cuenta los pedidos y suma el total comprado', () => {
    const pedidos = [{ id: 1, total: 5000 }, { id: 2, total: 2990 }]
    expect(resumenCliente(pedidos)).toEqual({ cantidad: 2, total: 7990 })
  })
  it('devuelve cero cuando el cliente no tiene pedidos', () => {
    expect(resumenCliente([])).toEqual({ cantidad: 0, total: 0 })
  })
})

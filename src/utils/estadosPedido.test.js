import { describe, expect, it } from 'vitest'
import { siguienteEstado, validarCodigoSeguimiento } from './estadosPedido'

describe('siguienteEstado', () => {
  it('un despacho en preparación pasa a despachado y pide código', () => {
    expect(siguienteEstado({ estado: 'preparacion', entrega: 'despacho' }))
      .toMatchObject({ estado: 'despachado', pideCodigo: true })
  })

  it('un retiro en preparación pasa directo a entregado', () => {
    expect(siguienteEstado({ estado: 'preparacion', entrega: 'retiro' }))
      .toMatchObject({ estado: 'entregado', pideCodigo: false })
  })

  it('un despachado pasa a entregado', () => {
    expect(siguienteEstado({ estado: 'despachado', entrega: 'despacho' }))
      .toMatchObject({ estado: 'entregado', pideCodigo: false })
  })

  it('un entregado no tiene siguiente paso', () => {
    expect(siguienteEstado({ estado: 'entregado', entrega: 'retiro' })).toBeNull()
  })
})

describe('validarCodigoSeguimiento', () => {
  it('acepta letras, números y guiones', () => {
    expect(validarCodigoSeguimiento(' CHX-123456 ')).toBe('')
  })

  it('rechaza vacío, espacios internos y más de 40 caracteres', () => {
    expect(validarCodigoSeguimiento('   ')).not.toBe('')
    expect(validarCodigoSeguimiento('CHX 123')).not.toBe('')
    expect(validarCodigoSeguimiento('A'.repeat(41))).not.toBe('')
  })
})

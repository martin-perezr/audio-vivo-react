import { describe, expect, it } from 'vitest'
import { formatoFecha } from './fecha'
describe('formatoFecha', () => {
  it('escribe la fecha en español con el mes en palabras', () => {
    expect(formatoFecha('2026-11-10')).toBe('10 de noviembre de 2026')
  })
})

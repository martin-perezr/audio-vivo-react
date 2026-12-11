import { beforeEach, describe, expect, it, vi } from 'vitest'
import { solicitarApi } from './authApi'
import { obtenerReporteVentas } from './reporteService'

vi.mock('./authApi', () => ({ solicitarApi: vi.fn() }))

beforeEach(() => vi.resetAllMocks())

describe('obtenerReporteVentas', () => {
  it('envía solo las fechas que vienen', async () => {
    await obtenerReporteVentas('t')
    await obtenerReporteVentas('t', '2026-11-01', '2026-11-30')

    expect(solicitarApi).toHaveBeenNthCalledWith(1, 'GET', '/admin/reportes/ventas', { token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(2, 'GET', '/admin/reportes/ventas?desde=2026-11-01&hasta=2026-11-30', { token: 't' })
  })
})
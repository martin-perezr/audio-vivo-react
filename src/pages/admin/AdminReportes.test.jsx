import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminReportes from './AdminReportes'
import { obtenerReporteVentas } from '../../services/reporteService'
import { obtenerSesion } from '../../services/usuarioService'

vi.mock('../../services/reporteService', () => ({ obtenerReporteVentas: vi.fn() }))
vi.mock('../../services/usuarioService', () => ({ cerrarSesion: vi.fn(), obtenerSesion: vi.fn() }))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const REPORTE = {
  desde: '2026-11-01',
  hasta: '2026-11-30',
  totalVendido: 389970,
  cantidadPedidos: 3,
  porEstado: [
    { estado: 'preparacion', pedidos: 1, total: 129990 },
    { estado: 'entregado', pedidos: 2, total: 259980 },
  ],
  porDia: [{ dia: '2026-11-15', pedidos: 3, total: 389970 }],
}

beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ rol: 'admin', token: 'jwt-de-prueba' })
  obtenerReporteVentas.mockResolvedValue({ status: 200, data: REPORTE })
})

describe('AdminReportes', () => {
  it('muestra el total, los pedidos por estado y por día', async () => {
    render(<MemoryRouter><AdminReportes /></MemoryRouter>)

    expect(await screen.findByText('En preparación')).toBeInTheDocument()
    expect(screen.getByText('Entregado')).toBeInTheDocument()
    expect(screen.getAllByText('$389.970').length).toBeGreaterThan(0)
    expect(screen.getByText('15 de noviembre de 2026')).toBeInTheDocument()
    expect(obtenerReporteVentas).toHaveBeenCalledWith('jwt-de-prueba', '', '')
  })

  it('consulta el período elegido', async () => {
    render(<MemoryRouter><AdminReportes /></MemoryRouter>)
    await screen.findByText('En preparación')

    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-11-01' } })
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-11-30' } })
    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    await vi.waitFor(() =>
      expect(obtenerReporteVentas).toHaveBeenLastCalledWith('jwt-de-prueba', '2026-11-01', '2026-11-30'))
  })

  it('no consulta si desde es posterior a hasta', async () => {
    render(<MemoryRouter><AdminReportes /></MemoryRouter>)
    await screen.findByText('En preparación')

    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-12-02' } })
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-12-01' } })
    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    expect(screen.getByText('La fecha "desde" no puede ser posterior a "hasta".')).toBeInTheDocument()
    expect(obtenerReporteVentas).toHaveBeenCalledTimes(1)
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminDashboard from './AdminDashboard'
import { listarCriticos, listarProductosAdmin } from '../../services/productoService'
import { obtenerReporteVentas } from '../../services/reporteService'
import { obtenerSesion } from '../../services/usuarioService'

vi.mock('../../services/productoService', () => ({ listarCriticos: vi.fn(), listarProductosAdmin: vi.fn() }))
vi.mock('../../services/reporteService', () => ({ obtenerReporteVentas: vi.fn() }))
vi.mock('../../services/usuarioService', () => ({ cerrarSesion: vi.fn(), obtenerSesion: vi.fn() }))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ rol: 'admin', token: 'jwt-de-prueba' })
})

describe('AdminDashboard', () => {
  it('resume productos, críticos y ventas con datos de la API', async () => {
    listarProductosAdmin.mockResolvedValue({
      status: 200,
      data: [{ id: 1, stock: 8, activo: true }, { id: 2, stock: 2, activo: true }, { id: 3, stock: 50, activo: false }],
    })
    listarCriticos.mockResolvedValue({ status: 200, data: [{ id: 2, stock: 2 }] })
    obtenerReporteVentas.mockResolvedValue({ status: 200, data: { totalVendido: 259980, cantidadPedidos: 3 } })
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>)

    expect(await screen.findByText('Productos activos')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('Con stock crítico').nextSibling).toHaveTextContent('1')
    expect(screen.getByText('Pedidos últimos 30 días').nextSibling).toHaveTextContent('3')
    expect(screen.getByText(/259\.980/)).toBeInTheDocument()
  })

  it('muestra un error si falla alguna consulta', async () => {
    listarProductosAdmin.mockResolvedValue({ status: 200, data: [] })
    listarCriticos.mockResolvedValue({ status: 200, data: [] })
    obtenerReporteVentas.mockResolvedValue({ status: 500 })
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>)

    expect(await screen.findByText('No se pudo cargar el resumen.')).toBeInTheDocument()
  })
})
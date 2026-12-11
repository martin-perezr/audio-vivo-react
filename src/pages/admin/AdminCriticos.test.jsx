import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminCriticos from './AdminCriticos'
import { listarCriticos } from '../../services/productoService'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'

vi.mock('../../services/productoService', () => ({ listarCriticos: vi.fn() }))
vi.mock('../../services/usuarioService', () => ({ cerrarSesion: vi.fn(), obtenerSesion: vi.fn() }))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ rol: 'admin', token: 'jwt-de-prueba' })
})

describe('AdminCriticos', () => {
  it('muestra los críticos que calcula el backend y avisa los agotados', async () => {
    listarCriticos.mockResolvedValue({
      status: 200,
      data: [
        { id: 1, codigo: 'GA001', nombre: 'Guitarra Folk', categoria: 'Guitarras', stock: 0 },
        { id: 2, codigo: 'BT001', nombre: 'Batería', categoria: 'Baterías', stock: 2 },
      ],
    })
    render(<MemoryRouter><AdminCriticos /></MemoryRouter>)

    expect(await screen.findByText('Guitarra Folk')).toBeInTheDocument()
    expect(screen.getByText('Batería')).toBeInTheDocument()
    expect(screen.getByText('Hay 1 producto agotado.')).toBeInTheDocument()
    expect(listarCriticos).toHaveBeenCalledWith('jwt-de-prueba', 3)
  })

  it('avisa cuando no hay críticos', async () => {
    listarCriticos.mockResolvedValue({ status: 200, data: [] })
    render(<MemoryRouter><AdminCriticos /></MemoryRouter>)

    expect(await screen.findByText('No hay productos con stock crítico.')).toBeInTheDocument()
  })

  it('cierra la sesión con un 401', async () => {
    listarCriticos.mockResolvedValue({ status: 401 })
    render(<MemoryRouter><AdminCriticos /></MemoryRouter>)

    await vi.waitFor(() => expect(cerrarSesion).toHaveBeenCalled())
  })
})

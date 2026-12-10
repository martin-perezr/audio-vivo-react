import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminDashboard from './AdminDashboard'
import AdminCriticos from './AdminCriticos'
import { solicitarApi } from '../../services/authApi'

vi.mock('../../services/authApi', () => ({
  solicitarApi: vi.fn(),
  mensajeDeError: (respuesta, defecto) => respuesta.data?.detail || defecto,
}))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.resetAllMocks()
  sessionStorage.clear()
  sessionStorage.setItem('sesion', JSON.stringify({
    id: 1, nombre: 'Admin', correo: 'admin@example.com', rol: 'admin',
    token: 'jwt-admin', venceEn: Date.now() + 60000,
  }))
  solicitarApi.mockImplementation(async (_method, url) => ({
    status: 200,
    data: url === '/admin/categorias' ? [{ id: 77, nombre: 'Cuerdas' }] : [
      { id: 1, codigo: 'A', nombre: 'Crítico real', categoriaId: 77, precio: 1000, stock: 2, activo: true },
      { id: 2, codigo: 'B', nombre: 'Producto normal', categoriaId: 77, precio: 2000, stock: 8, activo: true },
      { id: 3, codigo: 'C', nombre: 'Desactivado', categoriaId: 77, precio: 3000, stock: 1, activo: false },
    ],
  }))
})

it('el dashboard cuenta productos y unidades de MySQL', async () => {
  render(<MemoryRouter><AdminDashboard /></MemoryRouter>)
  const titulo = await screen.findByText('Unidades en bodega')
  expect(within(titulo.closest('.card')).getByText('11')).toBeInTheDocument()
  expect(solicitarApi).toHaveBeenCalledWith('GET', '/admin/productos', { token: 'jwt-admin' })
})

it('stock crítico usa inventario real y excluye productos desactivados', async () => {
  render(<MemoryRouter><AdminCriticos /></MemoryRouter>)
  expect(await screen.findByText('Crítico real')).toBeInTheDocument()
  expect(screen.queryByText('Producto normal')).not.toBeInTheDocument()
  expect(screen.queryByText('Desactivado')).not.toBeInTheDocument()
})

it('no muestra contadores en cero cuando el servidor rechaza el acceso', async () => {
  solicitarApi.mockResolvedValue({ status: 403 })
  render(<MemoryRouter><AdminDashboard /></MemoryRouter>)
  expect(await screen.findByText('Tu cuenta no tiene permiso para administrar productos.')).toBeInTheDocument()
  expect(screen.queryByText('Unidades en bodega')).not.toBeInTheDocument()
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminHistorial from './AdminHistorial'
import { listarUsuarios, obtenerSesion } from '../../services/usuarioService'
import { listarPedidosGestion } from '../../services/gestionService'
vi.mock('../../services/usuarioService', () => ({
  cerrarSesion: vi.fn(),
  listarUsuarios: vi.fn(),
  obtenerSesion: vi.fn(),
}))
vi.mock('../../services/gestionService', () => ({
  listarPedidosGestion: vi.fn(),
}))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))
const PEDIDOS = {
  2: [{ id: 1001, fecha: '2026-10-20T10:00:00', entrega: 'retiro', total: 3990, estado:
'entregado' }],
  3: [{ id: 1002, fecha: '2026-10-21T10:00:00', entrega: 'despacho', total: 10000, estado:
'preparacion' }],
}
beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ id: 1, rol: 'admin', token: 'jwt-de-prueba' })
  listarUsuarios.mockResolvedValue({
    status: 200,
    data: [
      { id: 1, nombre: 'Admin', correo: 'admin@correo.cl', rol: 'ADMIN', activo: true },
      { id: 2, nombre: 'Ana', correo: 'ana@correo.cl', rol: 'CLIENTE', activo: true },
      { id: 3, nombre: 'Luis', correo: 'luis@correo.cl', rol: 'CLIENTE', activo: true },
    ],
  })
  listarPedidosGestion.mockImplementation((token, id) =>
    Promise.resolve({ status: 200, data: PEDIDOS[id] ?? [] }))
})
describe('AdminHistorial', () => {
  it('muestra solo clientes y los pedidos del cliente elegido', async () => {
    render(<MemoryRouter><AdminHistorial /></MemoryRouter>)
    expect(await screen.findByText('1001')).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Admin/ })).not.toBeInTheDocument()
    expect(listarPedidosGestion).toHaveBeenCalledWith('jwt-de-prueba', '2')
    await userEvent.selectOptions(screen.getByLabelText('Cliente'), '3')
    expect(await screen.findByText('1002')).toBeInTheDocument()
    expect(screen.queryByText('1001')).not.toBeInTheDocument()
    expect(screen.getByText(/1 pedido · Total comprado: \$10\.000/)).toBeInTheDocument()
  })
  it('abre directo el cliente que viene en la dirección', async () => {
    render(<MemoryRouter initialEntries={['/admin/historial?usuarioId=3']}><AdminHistorial /></MemoryRouter>)
    expect(await screen.findByText('1002')).toBeInTheDocument()
    expect(listarPedidosGestion).toHaveBeenCalledWith('jwt-de-prueba', '3')
  })
  it('avisa cuando el cliente no tiene pedidos', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 200, data: [] })
    render(<MemoryRouter><AdminHistorial /></MemoryRouter>)
    expect(await screen.findByText('Este cliente todavía no tiene pedidos.')).toBeInTheDocument()
  })
})

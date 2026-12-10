import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminHistorial from './AdminHistorial'
import { listarPedidosGestion } from '../../services/gestionService'

vi.mock('../../services/gestionService', () => ({ listarPedidosGestion: vi.fn() }))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.resetAllMocks()
  localStorage.clear()
  sessionStorage.clear()
  sessionStorage.setItem('sesion', JSON.stringify({
    id: 1, nombre: 'Admin', correo: 'admin@example.com', rol: 'admin',
    token: 'jwt-admin', venceEn: Date.now() + 60000,
  }))
  localStorage.setItem('pedidos', JSON.stringify([{ id: 999, correo: 'local@example.com' }]))
  listarPedidosGestion.mockResolvedValue({ status: 200, data: [
    { id: 1001, fecha: '2026-12-08T10:00:00', cliente: 'Ana Rojas', correo: 'ana@correo.cl', entrega: 'retiro', total: 3990, estado: 'entregado' },
    { id: 1002, fecha: '2026-12-08T11:00:00', cliente: 'Luis Soto', correo: 'luis@correo.cl', entrega: 'despacho', total: 10000, estado: 'preparacion' },
  ] })
})

function abrir() {
  render(<MemoryRouter initialEntries={['/admin/historial']}>
    <Routes>
      <Route path="/admin/historial" element={<AdminHistorial />} />
      <Route path="/admin/pedidos/:id" element={<p>Detalle del pedido</p>} />
      <Route path="/login" element={<p>Pantalla de login</p>} />
    </Routes>
  </MemoryRouter>)
}

describe('AdminHistorial por API', () => {
  it('selecciona clientes del servidor, calcula totales y abre el comprobante', async () => {
    abrir()
    expect(await screen.findByText('1001')).toBeInTheDocument()
    expect(screen.queryByText('999')).not.toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Cliente'), 'luis@correo.cl')
    expect(screen.getByText('1002')).toBeInTheDocument()
    expect(screen.queryByText('1001')).not.toBeInTheDocument()
    expect(screen.getByText(/1 pedido · Total comprado: \$10\.000/)).toBeInTheDocument()
    expect(listarPedidosGestion).toHaveBeenCalledWith('jwt-admin')
    await userEvent.click(screen.getByRole('button', { name: 'Ver comprobante' }))
    expect(screen.getByText('Detalle del pedido')).toBeInTheDocument()
  })

  it('muestra un error de permisos sin confundirlo con un historial vacío', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 403 })
    abrir()
    expect(await screen.findByText('Tu cuenta no tiene permiso para consultar el historial.')).toBeInTheDocument()
    expect(screen.queryByText('Todavía no hay pedidos.')).not.toBeInTheDocument()
  })

  it('cierra la sesión y redirige ante 401', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 401 })
    abrir()
    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
  })
})

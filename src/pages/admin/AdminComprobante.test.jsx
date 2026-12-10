import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminComprobante from './AdminComprobante'
import { obtenerPedidoGestion } from '../../services/gestionService'

vi.mock('../../services/gestionService', () => ({
  obtenerPedidoGestion: vi.fn(), cambiarEstadoPedido: vi.fn(),
}))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.restoreAllMocks()
  vi.resetAllMocks()
  localStorage.clear()
  sessionStorage.clear()
  sessionStorage.setItem('sesion', JSON.stringify({
    id: 1, nombre: 'Admin', correo: 'admin@example.com', rol: 'admin',
    token: 'jwt-admin', venceEn: Date.now() + 60000,
  }))
})

function abrir(id) {
  render(<MemoryRouter initialEntries={['/admin/pedidos/' + id]}>
    <Routes>
      <Route path="/admin/pedidos/:id" element={<AdminComprobante />} />
      <Route path="/login" element={<p>Pantalla de login</p>} />
    </Routes>
  </MemoryRouter>)
}

describe('AdminComprobante por API', () => {
  it('consulta el pedido real de la URL y permite imprimirlo', async () => {
    obtenerPedidoGestion.mockResolvedValue({ status: 200, data: {
      id: 1001, fecha: '2026-12-08T10:00:00', nombre: 'Ana', apellidos: 'Rojas',
      correo: 'ana@correo.cl', entrega: 'retiro', total: 3990, estado: 'entregado',
      items: [{ id: 40, nombre: 'Púas', precio: 3990, cantidad: 1 }],
    } })
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    abrir(1001)
    expect(await screen.findByRole('heading', { name: 'Comprobante N° 1001' })).toBeInTheDocument()
    expect(obtenerPedidoGestion).toHaveBeenCalledWith('1001', 'jwt-admin')
    await userEvent.click(screen.getByRole('button', { name: 'Imprimir comprobante' }))
    expect(imprimir).toHaveBeenCalledOnce()
  })

  it('muestra el 404 de la API aunque exista un pedido local del mismo número', async () => {
    localStorage.setItem('pedidos', JSON.stringify([{ id: 999 }]))
    obtenerPedidoGestion.mockResolvedValue({ status: 404 })
    abrir(999)
    expect(await screen.findByText('El pedido N° 999 no existe.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Imprimir comprobante' })).not.toBeInTheDocument()
  })
})

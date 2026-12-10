import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import GestionPedido from './GestionPedido'
import { cambiarEstadoPedido, obtenerPedidoGestion } from '../../services/gestionService'

vi.mock('../../services/gestionService', () => ({
  obtenerPedidoGestion: vi.fn(),
  cambiarEstadoPedido: vi.fn(),
}))

vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const base = {
  id: 12, fecha: '2026-12-08T10:00:00', nombre: 'Ana', apellidos: 'Rojas', correo: 'ana@correo.cl',
  entrega: 'despacho', direccion: 'Av. Libertad 100', comuna: 'Viña del Mar', estado: 'preparacion',
  total: 7980, codigoSeguimiento: null, fechaDespacho: null, fechaEntrega: null,
  items: [{ id: 40, nombre: 'Púas', precio: 3990, cantidad: 2 }],
}

beforeEach(() => {
  sessionStorage.clear()
  vi.resetAllMocks()
  sessionStorage.setItem('sesion', JSON.stringify({
    id: 3, nombre: 'Vale', correo: 'vale@sonidovivo.cl', rol: 'vendedor',
    token: 'jwt-vendedor', venceEn: Date.now() + 60_000,
  }))
})

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/gestion/pedidos/12']}>
      <Routes>
        <Route path="/gestion/pedidos/:id" element={<GestionPedido />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('GestionPedido', () => {
  it('exige el código de seguimiento antes de despachar', async () => {
    obtenerPedidoGestion.mockResolvedValue({ status: 200, data: base })

    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Marcar como despachado' }))

    expect(screen.getByText('Ingresa el código de seguimiento del despacho.')).toBeInTheDocument()
    expect(cambiarEstadoPedido).not.toHaveBeenCalled()
  })

  it('despacha con el código y muestra el estado actualizado', async () => {
    obtenerPedidoGestion
      .mockResolvedValueOnce({ status: 200, data: base })
      .mockResolvedValueOnce({
        status: 200,
        data: { ...base, estado: 'despachado', codigoSeguimiento: 'CHX-123', fechaDespacho: '2026-12-09T09:00:00' },
      })
    cambiarEstadoPedido.mockResolvedValue({ status: 204 })

    renderizar()
    await userEvent.type(await screen.findByLabelText('Código de seguimiento'), ' CHX-123 ')
    await userEvent.click(screen.getByRole('button', { name: 'Marcar como despachado' }))

    expect(cambiarEstadoPedido).toHaveBeenCalledWith('12', 'despachado', 'CHX-123', 'jwt-vendedor')
    expect(await screen.findByText('Estado actualizado.')).toBeInTheDocument()
    expect(screen.getByText('CHX-123')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marcar como entregado' })).toBeInTheDocument()
  })

  it('un retiro se marca como retirado sin pedir código', async () => {
    obtenerPedidoGestion.mockResolvedValue({ status: 200, data: { ...base, entrega: 'retiro' } })
    cambiarEstadoPedido.mockResolvedValue({ status: 204 })

    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Marcar como retirado' }))

    expect(screen.queryByLabelText('Código de seguimiento')).not.toBeInTheDocument()
    expect(cambiarEstadoPedido).toHaveBeenCalledWith('12', 'entregado', null, 'jwt-vendedor')
  })

  it('ante un conflicto avisa y recarga el estado real', async () => {
    obtenerPedidoGestion
      .mockResolvedValueOnce({ status: 200, data: { ...base, estado: 'despachado' } })
      .mockResolvedValueOnce({ status: 200, data: { ...base, estado: 'entregado' } })
    cambiarEstadoPedido.mockResolvedValue({ status: 409 })

    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Marcar como entregado' }))

    expect(await screen.findByText(/ya cambió de estado/)).toBeInTheDocument()
    expect(screen.getByText(/no tiene más cambios de estado/)).toBeInTheDocument()
  })

  it('avisa si el pedido no existe', async () => {
    obtenerPedidoGestion.mockResolvedValue({ status: 404 })

    renderizar()

    expect(await screen.findByText('El pedido N° 12 no existe.')).toBeInTheDocument()
  })

  it('manda al login si la sesión venció', async () => {
    obtenerPedidoGestion.mockResolvedValue({ status: 401 })

    renderizar()

    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
  })
})

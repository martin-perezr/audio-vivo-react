import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import GestionPedidos from './GestionPedidos'
import { listarPedidosGestion } from '../../services/gestionService'

vi.mock('../../services/gestionService', () => ({ listarPedidosGestion: vi.fn() }))

vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const pedidos = [
  { id: 12, fecha: '2026-12-08T10:00:00', cliente: 'Ana Rojas', correo: 'ana@correo.cl', estado: 'preparacion', entrega: 'despacho', total: 7980, cantidadItems: 2, codigoSeguimiento: null },
  { id: 11, fecha: '2026-12-07T10:00:00', cliente: 'Luis Soto', correo: 'luis@correo.cl', estado: 'despachado', entrega: 'despacho', total: 5000, cantidadItems: 1, codigoSeguimiento: 'CHX-1' },
  { id: 10, fecha: '2026-12-06T10:00:00', cliente: 'Eva Díaz', correo: 'eva@correo.cl', estado: 'entregado', entrega: 'retiro', total: 3000, cantidadItems: 1, codigoSeguimiento: null },
]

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
    <MemoryRouter initialEntries={['/gestion/pedidos']}>
      <Routes>
        <Route path="/gestion/pedidos" element={<GestionPedidos />} />
        <Route path="/gestion/pedidos/:id" element={<p>Detalle del pedido</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('GestionPedidos', () => {
  it('muestra por defecto solo los pedidos pendientes', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 200, data: pedidos })

    renderizar()

    expect(await screen.findByText('Ana Rojas')).toBeInTheDocument()
    expect(screen.getByText('CHX-1')).toBeInTheDocument()
    expect(screen.queryByText('Eva Díaz')).not.toBeInTheDocument()
    expect(listarPedidosGestion).toHaveBeenCalledWith('jwt-vendedor')
  })

  it('filtra por estado y abre la gestión de un pedido', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 200, data: pedidos })

    renderizar()
    await userEvent.selectOptions(await screen.findByLabelText('Mostrar'), 'entregado')

    expect(screen.getByText('Eva Díaz')).toBeInTheDocument()
    expect(screen.queryByText('Ana Rojas')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Gestionar' }))
    expect(screen.getByText('Detalle del pedido')).toBeInTheDocument()
  })

  it('avisa si la cuenta no tiene permiso', async () => {
    listarPedidosGestion.mockResolvedValue({ status: 403 })

    renderizar()

    expect(await screen.findByText('Tu cuenta no tiene permiso para gestionar pedidos.')).toBeInTheDocument()
  })
})

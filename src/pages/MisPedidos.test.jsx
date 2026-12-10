import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MisPedidos from './MisPedidos'
import { solicitarApi } from '../services/authApi'

vi.mock('../services/authApi', () => ({
  solicitarApi: vi.fn(),
  enviarAuth: vi.fn(),
}))

vi.mock(
  '../components/templates/PlantillaPublica/PlantillaPublica',
  () => ({
    PlantillaPublica: ({ children }) => <div>{children}</div>,
  })
)

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.resetAllMocks()

  sessionStorage.setItem('sesion', JSON.stringify({
    id: 7,
    nombre: 'Ana',
    correo: 'ana@correo.cl',
    rol: 'cliente',
    token: 'jwt-de-prueba',
    venceEn: Date.now() + 60_000,
  }))
})

const resumen = [
  {
    id: 1001,
    fecha: '2026-11-29T12:00:00',
    estado: 'preparacion',
    entrega: 'despacho',
    total: 3990,
    cantidadItems: 1,
  },
  {
    id: 1000,
    fecha: '2026-11-28T10:00:00',
    estado: 'entregado',
    entrega: 'retiro',
    total: 15980,
    cantidadItems: 3,
  },
]

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/mis-pedidos']}>
      <Routes>
        <Route path="/mis-pedidos" element={<MisPedidos />} />
        <Route path="/mis-pedidos/:id" element={<p>Página del comprobante</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('MisPedidos', () => {
  it('consulta con el token y muestra los pedidos devueltos por la API', async () => {
    localStorage.setItem('pedidos', JSON.stringify([
      { id: 1002, correo: 'otro@correo.cl', entrega: 'retiro', total: 5000, estado: 'preparacion', items: [] },
    ]))
    solicitarApi.mockResolvedValue({ status: 200, data: resumen })

    renderizar()

    expect(await screen.findByText('Pedido N° 1001')).toBeInTheDocument()
    expect(screen.getByText('Pedido N° 1000')).toBeInTheDocument()
    expect(screen.queryByText('Pedido N° 1002')).not.toBeInTheDocument()

    expect(solicitarApi).toHaveBeenCalledWith('GET', '/pedidos/mis', { token: 'jwt-de-prueba' })
  })

  it('muestra el tipo de entrega y la cantidad de productos sin datos indefinidos', async () => {
    solicitarApi.mockResolvedValue({ status: 200, data: resumen })

    renderizar()

    expect(await screen.findByText(/Despacho a domicilio · 1 producto$/)).toBeInTheDocument()
    expect(screen.getByText(/Retiro en tienda · 3 productos/)).toBeInTheDocument()
    expect(screen.queryByText(/undefined/)).not.toBeInTheDocument()
  })

  it('abre el comprobante del pedido elegido', async () => {
    solicitarApi.mockResolvedValue({ status: 200, data: resumen })

    renderizar()

    const botones = await screen.findAllByRole('button', { name: 'Ver comprobante' })
    await userEvent.click(botones[0])

    expect(screen.getByText('Página del comprobante')).toBeInTheDocument()
  })

  it('muestra el código de seguimiento solo en los pedidos despachados', async () => {
    solicitarApi.mockResolvedValue({
      status: 200,
      data: [
        { ...resumen[0], estado: 'despachado', codigoSeguimiento: 'CHX-123456' },
        resumen[1],
      ],
    })

    renderizar()

    expect(await screen.findByText('CHX-123456')).toBeInTheDocument()
    expect(screen.getAllByText('Código de seguimiento:')).toHaveLength(1)
  })

  it('avisa cuando el cliente todavía no tiene pedidos', async () => {
    solicitarApi.mockResolvedValue({ status: 200, data: [] })

    renderizar()

    expect(await screen.findByText('Todavía no tienes pedidos.')).toBeInTheDocument()
  })
})

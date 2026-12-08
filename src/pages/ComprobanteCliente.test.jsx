import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ComprobanteCliente from './ComprobanteCliente'
import { solicitarApi } from '../services/authApi'

vi.mock('../services/authApi', async (original) => ({
  ...(await original()),
  solicitarApi: vi.fn(),
}))

vi.mock(
  '../components/templates/PlantillaPublica/PlantillaPublica',
  () => ({
    PlantillaPublica: ({ children }) => <div>{children}</div>,
  })
)

beforeEach(() => {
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

const pedido = {
  id: 1001,
  fecha: '2026-11-29T12:00:00',
  nombre: 'Ana',
  apellidos: 'Rojas',
  correo: 'ana@correo.cl',
  entrega: 'despacho',
  direccion: 'Av. Libertad 100',
  comuna: 'Viña del Mar',
  estado: 'despachado',
  total: 7980,
  items: [
    { id: 40, codigo: 'AC040', categoria: 'Accesorios', nombre: 'Púas', marca: 'Dunlop', modelo: null, imagen: null, precio: 3990, cantidad: 2 },
  ],
}

function renderizar(id = '1001') {
  return render(
    <MemoryRouter initialEntries={[`/mis-pedidos/${id}`]}>
      <Routes>
        <Route path="/mis-pedidos/:id" element={<ComprobanteCliente />} />
        <Route path="/login" element={<p>Página de login</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ComprobanteCliente', () => {
  it('consulta el pedido con el token y muestra el comprobante completo', async () => {
    solicitarApi.mockResolvedValue({ status: 200, data: pedido })

    renderizar()

    expect(await screen.findByRole('heading', { name: 'Comprobante N° 1001' })).toBeInTheDocument()
    expect(screen.getByText(/Ana Rojas \(ana@correo\.cl\)/)).toBeInTheDocument()
    expect(screen.getByText(/Despacho a Av\. Libertad 100, Viña del Mar/)).toBeInTheDocument()
    expect(screen.getByText('Púas × 2')).toBeInTheDocument()
    expect(solicitarApi).toHaveBeenCalledWith('GET', '/pedidos/1001', { token: 'jwt-de-prueba' })
  })

  it('muestra un aviso si el pedido no existe o es de otro cliente (404)', async () => {
    solicitarApi.mockResolvedValue({ status: 404, data: { detail: 'Pedido no encontrado.' } })

    renderizar('999')

    expect(await screen.findByText('No encontramos el pedido N° 999 entre tus compras.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /Comprobante N°/ })).not.toBeInTheDocument()
  })

  it('envía al login si la sesión venció en el servidor (401)', async () => {
    solicitarApi.mockResolvedValue({ status: 401, data: null })

    renderizar()

    expect(await screen.findByText('Página de login')).toBeInTheDocument()
    expect(sessionStorage.getItem('sesion')).toBeNull()
  })

  it('muestra el mensaje del backend cuando viene en "detail"', async () => {
    solicitarApi.mockResolvedValue({ status: 400, data: { detail: 'El id del pedido no es válido.' } })

    renderizar('abc')

    expect(await screen.findByText('El id del pedido no es válido.')).toBeInTheDocument()
  })

  it('usa un texto por defecto si el servidor falla sin mensaje', async () => {
    solicitarApi.mockResolvedValue({ status: 500, data: null })

    renderizar()

    expect(await screen.findByText('No se pudo cargar el comprobante.')).toBeInTheDocument()
  })
})

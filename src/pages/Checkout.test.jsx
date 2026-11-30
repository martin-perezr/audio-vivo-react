import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Checkout from './Checkout'
import { CarritoProvider } from '../context/CarritoContext'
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

const productoEnCarrito = {
  id: 40,
  nombre: 'Púas',
  precio: 3990,
  imagen: '',
  stock: 50,
  cantidad: 1,
}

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

  localStorage.setItem(
    'carrito',
    JSON.stringify([productoEnCarrito])
  )
})

async function confirmarCompra() {
  const usuario = userEvent.setup()

  render(
    <MemoryRouter>
      <CarritoProvider>
        <Checkout />
      </CarritoProvider>
    </MemoryRouter>
  )

  await usuario.type(
    screen.getByLabelText('Apellidos'),
    'Rojas'
  )

  await usuario.selectOptions(
    screen.getByLabelText('Forma de entrega'),
    'retiro'
  )

  await usuario.click(
    screen.getByRole('button', { name: 'Confirmar compra' })
  )
}

describe('Checkout', () => {
  it('envía el pedido a la API y vacía el carrito al recibir 201', async () => {
    solicitarApi.mockResolvedValue({
      status: 201,
      data: { id: 15 },
    })

    await confirmarCompra()

    expect(
      await screen.findByText(
        'Tu pedido N° 15 quedó registrado.'
      )
    ).toBeInTheDocument()

    expect(solicitarApi).toHaveBeenCalledWith(
      'POST',
      '/pedidos',
      {
        token: 'jwt-de-prueba',
        data: {
          nombre: 'Ana',
          apellidos: 'Rojas',
          correo: 'ana@correo.cl',
          entrega: 'RETIRO',
          direccion: null,
          comuna: null,
          items: [{ id: 40, cantidad: 1 }],
        },
      }
    )

    await waitFor(() => {
      expect(
        JSON.parse(localStorage.getItem('carrito'))
      ).toEqual([])
    })
  })

  it('conserva el carrito cuando el backend rechaza la compra por stock', async () => {
    solicitarApi.mockResolvedValue({
      status: 409,
      data: {},
    })

    await confirmarCompra()

    expect(
      await screen.findByText(
        'El stock cambió o no alcanza para completar el pedido.'
      )
    ).toBeInTheDocument()

    expect(
      JSON.parse(localStorage.getItem('carrito'))
    ).toEqual([productoEnCarrito])
  })
})
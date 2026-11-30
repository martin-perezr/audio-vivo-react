import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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

describe('MisPedidos', () => {
  it('consulta con el token y muestra los pedidos devueltos por la API', async () => {
    localStorage.setItem('pedidos', JSON.stringify([
      {
        id: 1002,
        correo: 'otro@correo.cl',
        entrega: 'retiro',
        total: 5000,
        estado: 'preparacion',
        items: [],
      },
    ]))

    solicitarApi.mockResolvedValue({
      status: 200,
      data: [
        {
          id: 1001,
          fecha: '2026-11-29T12:00:00',
          correo: 'ana@correo.cl',
          entrega: 'retiro',
          total: 3990,
          estado: 'preparacion',
          items: [],
        },
      ],
    })

    render(
      <MemoryRouter>
        <MisPedidos />
      </MemoryRouter>
    )

    expect(
      await screen.findByText('Pedido N° 1001')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Pedido N° 1002')
    ).not.toBeInTheDocument()

    expect(solicitarApi).toHaveBeenCalledWith(
      'GET',
      '/pedidos/mis',
      { token: 'jwt-de-prueba' }
    )
  })
})
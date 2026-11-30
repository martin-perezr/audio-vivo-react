import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import DetalleProducto from './DetalleProducto'
import { CarritoProvider } from '../context/CarritoContext'
import { solicitarApi } from '../services/authApi'

vi.mock('../services/authApi', () => ({
  solicitarApi: vi.fn(),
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

  solicitarApi.mockResolvedValue({
    status: 200,
    data: [],
  })
})

describe('DetalleProducto', () => {
  it('avisa cuando el producto no está en el catálogo de la API', async () => {
    render(
      <MemoryRouter initialEntries={['/producto/999']}>
        <CarritoProvider>
          <Routes>
            <Route
              path="/producto/:id"
              element={<DetalleProducto />}
            />
          </Routes>
        </CarritoProvider>
      </MemoryRouter>
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Producto no encontrado',
      })
    ).toBeInTheDocument()

    expect(solicitarApi).toHaveBeenCalledWith(
      'GET',
      '/catalogo/productos'
    )
  })
})
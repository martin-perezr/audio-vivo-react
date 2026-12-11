import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Catalogo from './Catalogo'
import { CarritoProvider } from '../context/CarritoContext'
import { solicitarApi } from '../services/authApi'
import productos from '../data/productos.json'
import categorias from '../data/categorias.json'

vi.mock('../services/authApi', () => ({
  solicitarApi: vi.fn(),
}))

vi.mock('../components/templates/PlantillaPublica/PlantillaPublica', () => ({
  PlantillaPublica: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.resetAllMocks()

  solicitarApi.mockImplementation(async (metodo, ruta) => {
    if (ruta === '/catalogo/productos') {
      return { status: 200, data: productos }
    }

    if (ruta === '/catalogo/categorias') {
      return { status: 200, data: categorias }
    }

    throw new Error(`Ruta inesperada: ${metodo} ${ruta}`)
  })
})

describe('Catalogo', () => {
  it('consulta la API y muestra los productos de la categoría indicada', async () => {
    render(
      <MemoryRouter initialEntries={['/categoria/bajos-electricos']}>
        <CarritoProvider>
          <Routes>
            <Route path="/categoria/:slug" element={<Catalogo />} />
          </Routes>
        </CarritoProvider>
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Bajos Eléctricos',
      }),
    ).toBeInTheDocument()

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)

    expect(solicitarApi).toHaveBeenCalledWith('GET', '/catalogo/productos')
    expect(solicitarApi).toHaveBeenCalledWith('GET', '/catalogo/categorias')
  })

  it('filtra por la búsqueda y avisa cuando no hay resultados', async () => {
    render(
      <MemoryRouter initialEntries={['/catalogo?q=ga001']}>
        <CarritoProvider>
          <Routes>
            <Route path="/catalogo" element={<Catalogo />} />
          </Routes>
        </CarritoProvider>
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: 'Guitarra Acústica Folk',
      }),
    ).toBeInTheDocument()

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)

    const buscador = screen.getByLabelText('Buscar productos')
    await userEvent.clear(buscador)
    await userEvent.type(buscador, 'zzz')

    expect(
      screen.getByText('No encontramos productos para "zzz".'),
    ).toBeInTheDocument()
  })
})
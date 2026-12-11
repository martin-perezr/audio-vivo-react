import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Ofertas from './Ofertas'
import { solicitarApi } from '../services/authApi'
vi.mock('../services/authApi', () => ({ solicitarApi: vi.fn() }))
vi.mock('../context/CarritoContext', () => ({ useCarrito: () => ({ agregar: vi.fn() }) }))
vi.mock('../components/templates/PlantillaPublica/PlantillaPublica', () => ({
  PlantillaPublica: ({ children }) => <div>{children}</div>,
}))
beforeEach(() => {
  vi.resetAllMocks()
})
describe('Ofertas', () => {
  it('muestra solo los productos con precio anterior mayor', async () => {
    solicitarApi.mockResolvedValue({
      status: 200,
      data: [
        { id: 5, nombre: 'Guitarra 3/4 Niños', marca: 'Yamaha', modelo: 'JR1', precio: 79990,
precioAnterior: 99990, stock: 6, imagen: '' },
        { id: 6, nombre: 'Guitarra Stratocaster', marca: 'Squier', modelo: 'Sonic', precio:
199990, precioAnterior: null, stock: 4, imagen: '' },
      ],
    })
    render(<MemoryRouter><Ofertas /></MemoryRouter>)
    expect(await screen.findByText('Guitarra 3/4 Niños')).toBeInTheDocument()
    expect(screen.queryByText('Guitarra Stratocaster')).not.toBeInTheDocument()
    expect(solicitarApi).toHaveBeenCalledWith('GET', '/catalogo/productos')
  })
  it('avisa cuando no hay ofertas', async () => {
    solicitarApi.mockResolvedValue({ status: 200, data: [] })
    render(<MemoryRouter><Ofertas /></MemoryRouter>)
    expect(await screen.findByText('Por ahora no hay productos en oferta.')).toBeInTheDocument()
  })
  it('muestra un error si la API falla', async () => {
    solicitarApi.mockResolvedValue({ status: 500 })
    render(<MemoryRouter><Ofertas /></MemoryRouter>)
    expect(await screen.findByText('No se pudieron cargar las ofertas.')).toBeInTheDocument()
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import GestionStock from './GestionStock'
import { actualizarStock, listarProductosGestion } from '../../services/gestionService'

vi.mock('../../services/gestionService', () => ({
  listarProductosGestion: vi.fn(),
  actualizarStock: vi.fn(),
}))

vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const productos = [
  { id: 1, codigo: 'GA001', categoriaId: 1, nombre: 'Guitarra Folk', precio: 129990, stock: 8, activo: true },
  { id: 2, codigo: 'AC010', categoriaId: 9, nombre: 'Púas', precio: 3990, stock: 2, activo: true },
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
    <MemoryRouter>
      <GestionStock />
    </MemoryRouter>
  )
}

describe('GestionStock', () => {
  it('lista los productos y marca los de stock crítico', async () => {
    listarProductosGestion.mockResolvedValue({ status: 200, data: productos })

    renderizar()

    expect(await screen.findByText('Guitarra Folk')).toBeInTheDocument()
    expect(screen.getByText('Crítico')).toBeInTheDocument()
  })

  it('guarda el stock nuevo y actualiza la fila sin recargar', async () => {
    listarProductosGestion.mockResolvedValue({ status: 200, data: productos })
    actualizarStock.mockResolvedValue({ status: 204 })

    renderizar()
    const campo = await screen.findByLabelText('Nuevo stock de Púas')
    await userEvent.clear(campo)
    await userEvent.type(campo, '15')
    const fila = campo.closest('tr')
    await userEvent.click(fila.querySelector('button'))

    expect(actualizarStock).toHaveBeenCalledWith(2, 15, 'jwt-vendedor')
    expect(await screen.findByText('Stock de Púas actualizado a 15.')).toBeInTheDocument()
    expect(screen.queryByText('Crítico')).not.toBeInTheDocument()
    expect(listarProductosGestion).toHaveBeenCalledTimes(1)
  })

  it('no envía un stock inválido', async () => {
    listarProductosGestion.mockResolvedValue({ status: 200, data: productos })

    renderizar()
    const campo = await screen.findByLabelText('Nuevo stock de Púas')
    await userEvent.clear(campo)
    await userEvent.type(campo, '-3')
    await userEvent.click(campo.closest('tr').querySelector('button'))

    expect(screen.getByText(/Púas: Ingresa un número entero desde 0\./)).toBeInTheDocument()
    expect(actualizarStock).not.toHaveBeenCalled()
  })

  it('filtra por nombre o código', async () => {
    listarProductosGestion.mockResolvedValue({ status: 200, data: productos })

    renderizar()
    await userEvent.type(await screen.findByLabelText('Buscar producto'), 'ga001')

    expect(screen.getByText('Guitarra Folk')).toBeInTheDocument()
    expect(screen.queryByText('Púas')).not.toBeInTheDocument()
  })
})

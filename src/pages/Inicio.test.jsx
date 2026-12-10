import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Inicio from './Inicio'
import { listarCategorias } from '../services/categoriaService'

vi.mock('../services/categoriaService', () => ({
  listarCategorias: vi.fn(),
}))

vi.mock(
  '../components/templates/PlantillaPublica/PlantillaPublica',
  () => ({
    PlantillaPublica: ({ children }) => <div>{children}</div>,
  })
)

beforeEach(() => {
  vi.resetAllMocks()
})

function renderizar() {
  return render(
    <MemoryRouter>
      <Inicio />
    </MemoryRouter>
  )
}

describe('Inicio', () => {
  it('muestra las categorías que entrega la API', async () => {
    listarCategorias.mockResolvedValue([
      { id: 1, nombre: 'Guitarras Acústicas', slug: 'guitarras-acusticas', imagen: '/img/a.jpg' },
      { id: 2, nombre: 'Baterías', slug: 'baterias', imagen: '/img/b.jpg' },
    ])

    renderizar()

    expect(screen.getByText('Cargando categorías...')).toBeInTheDocument()
    expect(await screen.findByText('Guitarras Acústicas')).toBeInTheDocument()
    expect(screen.getByText('Baterías')).toBeInTheDocument()
    expect(screen.queryByText('Cargando categorías...')).not.toBeInTheDocument()
  })

  it('avisa si no se pudieron cargar las categorías', async () => {
    listarCategorias.mockRejectedValue(new Error('No se pudieron cargar las categorías.'))

    renderizar()

    expect(await screen.findByText('No se pudieron cargar las categorías.')).toBeInTheDocument()
  })
})

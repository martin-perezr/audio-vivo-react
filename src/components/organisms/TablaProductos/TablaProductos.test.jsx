import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TablaProductos } from './TablaProductos'

const categorias = [{ id: 1, nombre: 'Guitarras Acústicas' }]
const productos = [
  { id: 1, codigo: 'GA001', nombre: 'Guitarra Folk', categoriaId: 1, precio: 129990, stock: 8, activo: true },
  { id: 2, codigo: 'GA002', nombre: 'Guitarra Clásica', categoriaId: 1, precio: 99990, stock: 2, activo: false },
]

describe('TablaProductos', () => {
  it('muestra la categoría por su nombre y avisa qué producto cambiar de estado', async () => {
    const onCambiarEstado = vi.fn()
    render(<TablaProductos productos={productos} categorias={categorias} onEditar={() => {}} onCambiarEstado={onCambiarEstado} />)

    expect(screen.getAllByText('Guitarras Acústicas')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Desactivar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Activar' }))

    expect(onCambiarEstado).toHaveBeenNthCalledWith(1, productos[0])
    expect(onCambiarEstado).toHaveBeenNthCalledWith(2, productos[1])
  })

  it('sin acciones no muestra botones ni la columna de estado', () => {
    render(<TablaProductos productos={[{ id: 3, codigo: 'X1', nombre: 'Púas', categoria: 'Accesorios', stock: 1 }]} />)

    expect(screen.getByText('Accesorios')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Precio')).not.toBeInTheDocument()
  })
})
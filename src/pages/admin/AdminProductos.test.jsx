import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminProductos from './AdminProductos'
import { listarCategoriasAdmin } from '../../services/categoriaService'
import {
  crearProducto,
  desactivarProducto,
  listarProductosAdmin,
} from '../../services/productoService'
import { obtenerSesion } from '../../services/usuarioService'

vi.mock('../../services/productoService', () => ({
  activarProducto: vi.fn(),
  crearProducto: vi.fn(),
  desactivarProducto: vi.fn(),
  editarProducto: vi.fn(),
  listarProductosAdmin: vi.fn(),
}))

vi.mock('../../services/categoriaService', () => ({ listarCategoriasAdmin: vi.fn() }))

vi.mock('../../services/usuarioService', () => ({
  cerrarSesion: vi.fn(),
  obtenerSesion: vi.fn(),
}))

vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const GUITARRA = {
  id: 1, codigo: 'GA001', categoriaId: 1, nombre: 'Guitarra Folk', marca: 'Yamaha', modelo: 'F310',
  precio: 129990, stock: 8, descripcion: 'Acústica', imagen: '/img/a.jpg', activo: true, precioAnterior: null,
}

beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ id: 1, rol: 'admin', token: 'jwt-de-prueba' })
  listarProductosAdmin.mockResolvedValue({ status: 200, data: [GUITARRA] })
  listarCategoriasAdmin.mockResolvedValue({
    status: 200,
    data: [
      { id: 1, nombre: 'Guitarras Acústicas', activo: true },
      { id: 9, nombre: 'Categoría Nueva', activo: true },
    ],
  })
})

async function llenar(etiqueta, valor) {
  const campo = screen.getByLabelText(etiqueta)
  await userEvent.clear(campo)
  await userEvent.type(campo, valor)
}

describe('AdminProductos', () => {
  it('lista los productos de la API con el nombre de su categoría', async () => {
    render(<MemoryRouter><AdminProductos /></MemoryRouter>)

    expect(await screen.findByText('Guitarra Folk')).toBeInTheDocument()
    expect(screen.getByText('Guitarras Acústicas')).toBeInTheDocument()
    expect(listarProductosAdmin).toHaveBeenCalledWith('jwt-de-prueba')
  })

  it('crea un producto en una categoría nueva y envía categoriaId', async () => {
    crearProducto.mockResolvedValue({ status: 201, data: { id: 2 } })
    render(<MemoryRouter><AdminProductos /></MemoryRouter>)

    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo producto' }))
    await llenar('Código', 'GA099')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '9')
    await llenar('Nombre', 'Guitarra de prueba')
    await llenar('Marca', 'Yamaha')
    await llenar('Precio (CLP)', '99990')
    await llenar('Stock', '5')
    await llenar('Descripción', 'Solo para la prueba.')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Producto creado.')).toBeInTheDocument()
    expect(crearProducto).toHaveBeenCalledWith(expect.objectContaining({
      codigo: 'GA099', categoriaId: 9, precio: 99990, stock: 5, precioAnterior: null,
    }), 'jwt-de-prueba')
    expect(listarProductosAdmin).toHaveBeenCalledTimes(2)
  })

  it('muestra el 409 cuando el código ya existe', async () => {
    crearProducto.mockResolvedValue({ status: 409 })
    render(<MemoryRouter><AdminProductos /></MemoryRouter>)

    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo producto' }))
    await llenar('Código', 'GA100')
    await llenar('Nombre', 'Otra')
    await llenar('Marca', 'Yamaha')
    await llenar('Precio (CLP)', '1000')
    await llenar('Stock', '1')
    await llenar('Descripción', 'Texto')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Ya existe un producto con ese código.')).toBeInTheDocument()
  })

  it('desactiva un producto después de confirmar', async () => {
    desactivarProducto.mockResolvedValue({ status: 204 })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<MemoryRouter><AdminProductos /></MemoryRouter>)

    const fila = (await screen.findByText('Guitarra Folk')).closest('tr')
    await userEvent.click(within(fila).getByRole('button', { name: 'Desactivar' }))

    expect(desactivarProducto).toHaveBeenCalledWith(1, 'jwt-de-prueba')
    expect(await screen.findByText('Producto desactivado.')).toBeInTheDocument()
  })
})
    
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminProductos from './AdminProductos'
import { solicitarApi } from '../../services/authApi'

vi.mock('../../services/authApi', () => ({
  solicitarApi: vi.fn(),
  mensajeDeError: (respuesta, defecto) => respuesta.data?.detail || defecto,
}))
vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

const categoria = { id: 77, nombre: 'Categoría desde MySQL', activo: true }
const producto = { id: 12, codigo: 'REAL12', categoriaId: 77, nombre: 'Producto real', marca: 'Marca',
  modelo: 'Modelo', descripcion: 'Descripción', precio: 12000, stock: 2, imagen: '/img/logo.png', activo: true }
let inventario
let conflicto

beforeEach(() => {
  vi.resetAllMocks()
  localStorage.clear()
  sessionStorage.clear()
  sessionStorage.setItem('sesion', JSON.stringify({
    id: 1, nombre: 'Admin', correo: 'admin@example.com', rol: 'admin',
    token: 'jwt-admin', venceEn: Date.now() + 60000,
  }))
  localStorage.setItem('sonido_vivo_productos', JSON.stringify([{ ...producto, nombre: 'Producto local viejo' }]))
  inventario = [{ ...producto }]
  conflicto = false
  solicitarApi.mockImplementation(async (method, url, opciones) => {
    if (method === 'GET' && url === '/admin/categorias') return { status: 200, data: [categoria] }
    if (method === 'GET' && url === '/admin/productos') return { status: 200, data: inventario.map((p) => ({ ...p })) }
    if (method === 'POST') {
      if (conflicto) return { status: 409, data: { detail: 'El código ya existe en el servidor.' } }
      inventario.push({ ...opciones.data, id: 99, activo: true })
      return { status: 201, data: { id: 99 } }
    }
    if (method === 'DELETE') inventario[0].activo = false
    if (method === 'PUT' && url.endsWith('/activar')) inventario[0].activo = true
    if (method === 'PUT' && !url.endsWith('/activar')) inventario[0] = { ...inventario[0], ...opciones.data }
    return { status: 204 }
  })
})

function abrir() {
  render(<MemoryRouter initialEntries={['/admin/productos']}>
    <Routes>
      <Route path="/admin/productos" element={<AdminProductos />} />
      <Route path="/login" element={<p>Pantalla de login</p>} />
    </Routes>
  </MemoryRouter>)
}

async function completar() {
  await userEvent.click(await screen.findByRole('button', { name: 'Nuevo producto' }))
  await userEvent.type(screen.getByLabelText('Código'), 'NUEVO99')
  await userEvent.type(screen.getByLabelText('Nombre'), 'Producto nuevo')
  await userEvent.type(screen.getByLabelText('Marca'), 'Marca')
  await userEvent.type(screen.getByLabelText('Modelo'), 'Modelo')
  await userEvent.type(screen.getByLabelText('Precio (CLP)'), '23000')
  await userEvent.type(screen.getByLabelText('Stock'), '4')
  await userEvent.type(screen.getByLabelText('Descripción'), 'Descripción nueva')
  await userEvent.selectOptions(screen.getByLabelText('Categoría'), '77')
}

describe('AdminProductos por API', () => {
  it('muestra el inventario real y no el almacenado en el navegador', async () => {
    abrir()
    expect(await screen.findByText('Producto real')).toBeInTheDocument()
    expect(screen.getByText('Categoría desde MySQL')).toBeInTheDocument()
    expect(screen.queryByText('Producto local viejo')).not.toBeInTheDocument()
  })

  it('crea con el ID real de categoría y vuelve a consultar el inventario', async () => {
    abrir()
    await screen.findByText('Producto real')
    await completar()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Producto nuevo')).toBeInTheDocument()
    expect(solicitarApi).toHaveBeenCalledWith('POST', '/admin/productos', {
      token: 'jwt-admin',
      data: { codigo: 'NUEVO99', categoriaId: 77, nombre: 'Producto nuevo', marca: 'Marca',
        modelo: 'Modelo', precio: 23000, stock: 4, descripcion: 'Descripción nueva', imagen: '/img/logo.png' },
    })
    expect(JSON.parse(localStorage.getItem('sonido_vivo_productos'))[0].nombre).toBe('Producto local viejo')
  })

  it('edita conservando la categoría real y recarga los cambios', async () => {
    abrir()
    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    expect(screen.getByLabelText('Categoría')).toHaveValue('77')
    await userEvent.clear(screen.getByLabelText('Precio (CLP)'))
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '45000')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Producto actualizado.')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByLabelText('Precio (CLP)')).not.toBeInTheDocument())
    expect(solicitarApi).toHaveBeenCalledWith('PUT', '/admin/productos/12', {
      token: 'jwt-admin', data: expect.objectContaining({ categoriaId: 77, precio: 45000 }),
    })
    expect(inventario[0].precio).toBe(45000)
  })

  it('desactiva y reactiva sin borrar físicamente el producto', async () => {
    abrir()
    await userEvent.click(await screen.findByRole('button', { name: 'Desactivar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, desactivar' }))
    const reactivar = await screen.findByRole('button', { name: 'Reactivar' })
    await waitFor(() => expect(reactivar).toBeEnabled())
    await userEvent.click(reactivar)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Desactivar' })).toBeEnabled())
    expect(solicitarApi).toHaveBeenCalledWith('DELETE', '/admin/productos/12', { token: 'jwt-admin' })
    expect(solicitarApi).toHaveBeenCalledWith('PUT', '/admin/productos/12/activar', { token: 'jwt-admin' })
    expect(inventario).toHaveLength(1)
  })

  it('conserva el formulario y muestra el conflicto del servidor', async () => {
    conflicto = true
    abrir()
    await screen.findByText('Producto real')
    await completar()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('El código ya existe en el servidor.')).toBeInTheDocument()
    expect(screen.getByLabelText('Código')).toHaveValue('NUEVO99')
    expect(screen.queryByText('Producto creado.')).not.toBeInTheDocument()
  })

  it('redirige al login si la API devuelve 401', async () => {
    solicitarApi.mockResolvedValue({ status: 401 })
    abrir()
    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
    expect(sessionStorage.getItem('sesion')).toBeNull()
  })
})

import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminUsuarios from './AdminUsuarios'
import { cambiarRolUsuario, desactivarUsuario, listarUsuarios, obtenerSesion } from '../../services/usuarioService'

vi.mock('../../services/usuarioService', () => ({
  cambiarRolUsuario: vi.fn(),
  cerrarSesion: vi.fn(),
  desactivarUsuario: vi.fn(),
  listarUsuarios: vi.fn(),
  modificarUsuario: vi.fn(),
  obtenerSesion: vi.fn(),
}))

vi.mock('../../components/templates/PlantillaAdmin/PlantillaAdmin', () => ({
  PlantillaAdmin: ({ children }) => <div>{children}</div>,
}))

beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ id: 1, rol: 'admin', token: 'jwt-de-prueba' })
  listarUsuarios.mockResolvedValue({
    status: 200,
    data: [
      { id: 1, nombre: 'Admin', correo: 'admin@correo.cl', rol: 'ADMIN', activo: true },
      { id: 2, nombre: 'Ana', correo: 'ana@correo.cl', rol: 'CLIENTE', activo: true },
    ],
  })
})

it('marca al usuario como inactivo al desactivarlo, sin recargar la lista', async () => {
  desactivarUsuario.mockResolvedValue({ status: 204 })
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)

  const fila = (await screen.findByText('Ana')).closest('tr')
  await userEvent.click(within(fila).getByRole('button', { name: 'Desactivar' }))

  expect(await within(fila).findByText('Inactivo')).toBeInTheDocument()
  expect(within(fila).getByRole('button', { name: 'Activar' })).toBeEnabled()
  expect(within(fila).queryByRole('button', { name: 'Desactivar' })).not.toBeInTheDocument()
  expect(desactivarUsuario).toHaveBeenCalledWith(2, 'jwt-de-prueba')
  expect(listarUsuarios).toHaveBeenCalledTimes(1)
})

it('deja al usuario activo si el backend rechaza la desactivación', async () => {
  desactivarUsuario.mockResolvedValue({ status: 404 })
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)

  const fila = (await screen.findByText('Ana')).closest('tr')
  await userEvent.click(within(fila).getByRole('button', { name: 'Desactivar' }))

  expect(await screen.findByText('El usuario ya no está disponible.')).toBeInTheDocument()
  expect(within(fila).getByText('Activo')).toBeInTheDocument()
})

it('muestra "Ver pedidos" solo en las filas de clientes', async () => {
  render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)

  const filaAna = (await screen.findByText('Ana')).closest('tr')
  const filaAdmin = screen.getByText('Admin').closest('tr')

  expect(within(filaAna).getByRole('button', { name: 'Ver pedidos' })).toBeInTheDocument()
  expect(within(filaAdmin).queryByRole('button', { name: 'Ver pedidos' })).not.toBeInTheDocument()
})

it('cambia el rol de un usuario sin recargar la lista', async () => {
  cambiarRolUsuario.mockResolvedValue({ status: 204 })
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)

  const selector = await screen.findByLabelText('Rol de Ana')
  await userEvent.selectOptions(selector, 'VENDEDOR')

  expect(cambiarRolUsuario).toHaveBeenCalledWith(2, 'VENDEDOR', 'jwt-de-prueba')
  expect(await screen.findByLabelText('Rol de Ana')).toHaveValue('VENDEDOR')
  expect(listarUsuarios).toHaveBeenCalledTimes(1)
})

it('no deja que el administrador cambie su propio rol', async () => {
  render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)

  expect(await screen.findByLabelText('Rol de Admin')).toBeDisabled()
})

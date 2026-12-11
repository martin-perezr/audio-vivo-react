import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Perfil from './Perfil'
import {
  actualizarSesion,
  modificarPerfil,
  obtenerPerfil,
  obtenerSesion,
} from '../services/usuarioService'
vi.mock('../services/usuarioService', () => ({
  actualizarSesion: vi.fn(),
  cerrarSesion: vi.fn(),
  modificarPerfil: vi.fn(),
  obtenerPerfil: vi.fn(),
  obtenerSesion: vi.fn(),
}))
vi.mock('../components/templates/PlantillaPublica/PlantillaPublica', () => ({
  PlantillaPublica: ({ children }) => <div>{children}</div>,
}))
beforeEach(() => {
  vi.resetAllMocks()
  obtenerSesion.mockReturnValue({ id: 2, rol: 'cliente', token: 'jwt-de-prueba' })
  obtenerPerfil.mockResolvedValue({
    status: 200,
    data: { id: 2, nombre: 'Ana Rojas', correo: 'ana@correo.cl', rol: 'CLIENTE', activo: true },
  })
})
describe('Perfil', () => {
  it('carga los datos del usuario y muestra el rol sin poder editarlo', async () => {
    render(<MemoryRouter><Perfil /></MemoryRouter>)
    expect(await screen.findByDisplayValue('Ana Rojas')).toBeInTheDocument()
    expect(screen.getByDisplayValue('ana@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('Cliente')).toBeInTheDocument()
    expect(screen.queryByLabelText('Rol')).not.toBeInTheDocument()
  })
  it('guarda los cambios y actualiza la sesión', async () => {
    modificarPerfil.mockResolvedValue({ status: 204 })
    render(<MemoryRouter><Perfil /></MemoryRouter>)
    const nombre = await screen.findByLabelText('Nombre')
    await userEvent.clear(nombre)
    await userEvent.type(nombre, 'Ana María Rojas')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('Tus datos se guardaron correctamente.')).toBeInTheDocument()
    expect(modificarPerfil).toHaveBeenCalledWith(
      { nombre: 'Ana María Rojas', correo: 'ana@correo.cl' }, 'jwt-de-prueba')
    expect(actualizarSesion).toHaveBeenCalledWith({ nombre: 'Ana María Rojas', correo:
'ana@correo.cl' })
  })
  it('no envía datos inválidos', async () => {
    render(<MemoryRouter><Perfil /></MemoryRouter>)
    const correo = await screen.findByLabelText('Correo')
    await userEvent.clear(correo)
    await userEvent.type(correo, 'correo-malo')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText(/Ingresa un correo válido/)).toBeInTheDocument()
    expect(modificarPerfil).not.toHaveBeenCalled()
  })
  it('avisa cuando el correo ya es de otra cuenta', async () => {
    modificarPerfil.mockResolvedValue({ status: 409 })
    render(<MemoryRouter><Perfil /></MemoryRouter>)
    await screen.findByDisplayValue('Ana Rojas')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('Ese correo ya está registrado por otra cuenta.')).toBeInTheDocument()
    expect(actualizarSesion).not.toHaveBeenCalled()
  })
})

import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { RutaProtegida } from './RutaProtegida'
import { revalidarSesion } from '../services/usuarioService'

vi.mock('../services/usuarioService', () => ({ revalidarSesion: vi.fn() }))

function Login() {
  return <p>Login desde {useLocation().state?.desde}</p>
}

function renderizar(rol, ruta = '/privada') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/" element={<p>Inicio</p>} />
        <Route path="/login" element={<Login />} />
        <Route element={<RutaProtegida rol={rol} />}>
          <Route path="/privada" element={<p>Contenido privado</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.resetAllMocks()
})

it('muestra un aviso mientras la API confirma la sesión', () => {
  revalidarSesion.mockReturnValue(new Promise(() => {}))
  renderizar()

  expect(screen.getByRole('status')).toHaveTextContent('Verificando sesión…')
  expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
})

it('manda al login sin sesión y recuerda la ruta de origen', async () => {
  revalidarSesion.mockResolvedValue(null)
  renderizar()

  expect(await screen.findByText('Login desde /privada')).toBeInTheDocument()
})

it('deja pasar a cualquier cuenta con sesión si no se pide rol', async () => {
  revalidarSesion.mockResolvedValue({ id: 7, rol: 'cliente' })
  renderizar()

  expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
})

it('manda al inicio si la cuenta no tiene el rol pedido', async () => {
  revalidarSesion.mockResolvedValue({ id: 7, rol: 'cliente' })
  renderizar('admin')

  expect(await screen.findByText('Inicio')).toBeInTheDocument()
})

it('deja pasar si la cuenta tiene el rol pedido', async () => {
  revalidarSesion.mockResolvedValue({ id: 1, rol: 'admin' })
  renderizar('admin')

  expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
})

function renderizarConRoles(roles) {
  return render(
    <MemoryRouter initialEntries={['/gestion']}>
      <Routes>
        <Route path="/" element={<p>Inicio</p>} />
        <Route element={<RutaProtegida roles={roles} />}>
          <Route path="/gestion" element={<p>Panel de gestión</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

it('deja pasar a cualquiera de los roles permitidos', async () => {
  revalidarSesion.mockResolvedValue({ id: 3, rol: 'vendedor' })
  renderizarConRoles(['admin', 'vendedor'])

  expect(await screen.findByText('Panel de gestión')).toBeInTheDocument()
})

it('manda al inicio si el rol no está entre los permitidos', async () => {
  revalidarSesion.mockResolvedValue({ id: 7, rol: 'cliente' })
  renderizarConRoles(['admin', 'vendedor'])

  expect(await screen.findByText('Inicio')).toBeInTheDocument()
})

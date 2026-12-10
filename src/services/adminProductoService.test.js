import { beforeEach, expect, it, vi } from 'vitest'
import { solicitarApi } from './authApi'
import { activarProductoAdmin, crearProductoAdmin, desactivarProductoAdmin, editarProductoAdmin, listarProductosAdmin } from './adminProductoService'

vi.mock('./authApi', () => ({ solicitarApi: vi.fn() }))
beforeEach(() => vi.resetAllMocks())

it.each([
  [listarProductosAdmin, ['jwt'], 'GET', '/admin/productos', { token: 'jwt' }],
  [crearProductoAdmin, [{ categoriaId: 77 }, 'jwt'], 'POST', '/admin/productos', { data: { categoriaId: 77 }, token: 'jwt' }],
  [editarProductoAdmin, [12, { stock: 8 }, 'jwt'], 'PUT', '/admin/productos/12', { data: { stock: 8 }, token: 'jwt' }],
  [desactivarProductoAdmin, [12, 'jwt'], 'DELETE', '/admin/productos/12', { token: 'jwt' }],
  [activarProductoAdmin, [12, 'jwt'], 'PUT', '/admin/productos/12/activar', { token: 'jwt' }],
])('envía la operación administrativa con Bearer y conserva los errores HTTP', async (operacion, argumentos, method, url, opciones) => {
  const conflicto = { status: 409, data: { detail: 'Código duplicado.' } }
  solicitarApi.mockResolvedValue(conflicto)
  expect(await operacion(...argumentos)).toBe(conflicto)
  expect(solicitarApi).toHaveBeenCalledWith(method, url, opciones)
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { solicitarApi } from './authApi'
import {
  activarProducto,
  crearProducto,
  desactivarProducto,
  editarProducto,
  listarCriticos,
  listarProductosAdmin,
} from './productoService'

vi.mock('./authApi', () => ({ solicitarApi: vi.fn() }))

beforeEach(() => {
  vi.resetAllMocks()
  solicitarApi.mockResolvedValue({ status: 200 })
})

describe('productoService', () => {
  it('llama a cada endpoint de productos con el token', async () => {
    const datos = { codigo: 'GA099' }
    await listarProductosAdmin('t')
    await crearProducto(datos, 't')
    await editarProducto(7, datos, 't')
    await desactivarProducto(7, 't')
    await activarProducto(7, 't')

    expect(solicitarApi).toHaveBeenNthCalledWith(1, 'GET', '/admin/productos', { token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(2, 'POST', '/admin/productos', { data: datos, token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(3, 'PUT', '/admin/productos/7', { data: datos, token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(4, 'DELETE', '/admin/productos/7', { token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(5, 'PUT', '/admin/productos/7/activar', { token: 't' })
  })

  it('pide los críticos con umbral 3 por defecto', async () => {
    await listarCriticos('t')
    await listarCriticos('t', 5)

    expect(solicitarApi).toHaveBeenNthCalledWith(1, 'GET', '/admin/productos/criticos?umbral=3', { token: 't' })
    expect(solicitarApi).toHaveBeenNthCalledWith(2, 'GET', '/admin/productos/criticos?umbral=5', { token: 't' })
  })
})
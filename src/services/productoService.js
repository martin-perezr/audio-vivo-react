import { solicitarApi } from './authApi'

export function listarProductosAdmin(token) {
  return solicitarApi('GET', '/admin/productos', { token })
}

export function crearProducto(datos, token) {
  return solicitarApi('POST', '/admin/productos', { data: datos, token })
}

export function editarProducto(id, datos, token) {
  return solicitarApi('PUT', `/admin/productos/${id}`, { data: datos, token })
}

export function desactivarProducto(id, token) {
  return solicitarApi('DELETE', `/admin/productos/${id}`, { token })
}

export function activarProducto(id, token) {
  return solicitarApi('PUT', `/admin/productos/${id}/activar`, { token })
}

export function listarCriticos(token, umbral = 3) {
  return solicitarApi('GET', `/admin/productos/criticos?umbral=${umbral}`, { token })
}
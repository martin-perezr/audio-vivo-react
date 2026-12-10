import { solicitarApi } from './authApi'

export function listarProductosAdmin(token) {
  return solicitarApi('GET', '/admin/productos', { token })
}

export function crearProductoAdmin(datos, token) {
  return solicitarApi('POST', '/admin/productos', { data: datos, token })
}

export function editarProductoAdmin(id, datos, token) {
  return solicitarApi('PUT', '/admin/productos/' + id, { data: datos, token })
}

export function desactivarProductoAdmin(id, token) {
  return solicitarApi('DELETE', '/admin/productos/' + id, { token })
}

export function activarProductoAdmin(id, token) {
  return solicitarApi('PUT', '/admin/productos/' + id + '/activar', { token })
}

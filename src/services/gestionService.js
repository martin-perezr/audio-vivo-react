import { solicitarApi } from './authApi'

// Operaciones del panel interno (ADMIN y VENDEDOR): pedidos y stock.

export function listarPedidosGestion(token, usuarioId) {
  const filtro = usuarioId ? `?usuarioId=${usuarioId}` : ''
  return solicitarApi('GET', `/admin/pedidos${filtro}`, { token })
}

export function obtenerPedidoGestion(id, token) {
  return solicitarApi('GET', `/admin/pedidos/${id}`, { token })
}

export function cambiarEstadoPedido(id, estado, codigoSeguimiento, token) {
  const data = codigoSeguimiento ? { estado, codigoSeguimiento } : { estado }
  return solicitarApi('PUT', `/admin/pedidos/${id}/estado`, { data, token })
}

export function listarProductosGestion(token) {
  return solicitarApi('GET', '/gestion/productos', { token })
}

export function actualizarStock(id, stock, token) {
  return solicitarApi('PUT', `/gestion/productos/${id}/stock`, { data: { stock }, token })
}

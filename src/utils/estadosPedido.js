export const TEXTO_ESTADO = {
  preparacion: 'En preparación',
  despachado: 'Despachado',
  entregado: 'Entregado',
}

// Siguiente paso permitido para un pedido, igual que la regla del backend:
// despacho: preparación → despachado → entregado; retiro: preparación → entregado.
// Devuelve null cuando el pedido ya terminó.
export function siguienteEstado(pedido) {
  if (pedido.estado === 'preparacion') {
    return pedido.entrega === 'despacho'
      ? { estado: 'despachado', texto: 'Marcar como despachado', pideCodigo: true }
      : { estado: 'entregado', texto: 'Marcar como retirado', pideCodigo: false }
  }
  if (pedido.estado === 'despachado') {
    return { estado: 'entregado', texto: 'Marcar como entregado', pideCodigo: false }
  }
  return null
}

const CODIGO_VALIDO = /^[A-Za-z0-9-]{1,40}$/

export function validarCodigoSeguimiento(codigo) {
  const limpio = codigo.trim()
  if (!limpio) return 'Ingresa el código de seguimiento del despacho.'
  if (!CODIGO_VALIDO.test(limpio)) return 'Usa hasta 40 letras, números o guiones, sin espacios.'
  return ''
}

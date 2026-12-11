export function esOferta(producto) {
  return Number.isFinite(producto.precioAnterior) && producto.precioAnterior > producto.precio
}
export function porcentajeDescuento(producto) {
  return Math.round((1 - producto.precio / producto.precioAnterior) * 100)
}

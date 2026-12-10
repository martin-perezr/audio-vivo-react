export function hayStock(producto) {
  return producto.stock > 0
}

// Un producto es crítico cuando le quedan STOCK_CRITICO unidades o menos (pero aún tiene stock).
export const STOCK_CRITICO = 3

export function esStockCritico(producto) {
  return producto.stock > 0 && producto.stock <= STOCK_CRITICO
}
export const STOCK_MAXIMO = 100000

// Valida el stock que ingresa el vendedor: entero entre 0 y STOCK_MAXIMO (igual que el backend).
export function validarStock(valor) {
  if (!/^\d+$/.test(String(valor).trim())) return 'Ingresa un número entero desde 0.'
  if (Number(valor) > STOCK_MAXIMO) return `El stock no puede superar ${STOCK_MAXIMO}.`
  return ''
}

export function resumenCliente(pedidos) {
  return {
    cantidad: pedidos.length,
    total: pedidos.reduce((total, pedido) => total + pedido.total, 0),
  }
}

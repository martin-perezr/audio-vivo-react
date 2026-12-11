import { solicitarApi } from './authApi'

export function obtenerReporteVentas(token, desde, hasta) {
  const parametros = new URLSearchParams()

  if (desde) parametros.set('desde', desde)
  if (hasta) parametros.set('hasta', hasta)

  const consulta = parametros.toString()
  const ruta = `/admin/reportes/ventas${consulta ? `?${consulta}` : ''}`

  return solicitarApi('GET', ruta, { token })
}
export function urlMapa(punto) {
  return `https://www.google.com/maps?q=${punto.lat},${punto.lng}&z=16&output=embed`
}
export function urlComoLlegar(punto) {
  return `https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lng}`
}

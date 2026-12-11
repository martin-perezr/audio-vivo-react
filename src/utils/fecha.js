export function formatoFecha(fecha) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

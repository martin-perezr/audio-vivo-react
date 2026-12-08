import { solicitarApi } from './authApi'

export async function listarCategorias() {
  const respuesta = await solicitarApi('GET', '/catalogo/categorias')

  if (respuesta.status < 200 || respuesta.status >= 300) {
    throw new Error(
      respuesta.data?.detail || 'No se pudieron cargar las categorías.'
    )
  }

  if (!Array.isArray(respuesta.data)) {
    throw new Error('La respuesta de categorías no tiene el formato esperado.')
  }

  return respuesta.data
}
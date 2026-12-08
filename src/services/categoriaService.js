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

export function listarCategoriasAdmin(token) {
  return solicitarApi('GET', '/admin/categorias', { token })
}

export function crearCategoria(datos, token) {
  return solicitarApi('POST', '/admin/categorias', { data: datos, token })
}

export function editarCategoria(id, datos, token) {
  return solicitarApi('PUT', `/admin/categorias/${id}`, { data: datos, token })
}

export function desactivarCategoria(id, token) {
  return solicitarApi('DELETE', `/admin/categorias/${id}`, { token })
}

export function activarCategoria(id, token) {
  return solicitarApi('PUT', `/admin/categorias/${id}/activar`, { token })
}
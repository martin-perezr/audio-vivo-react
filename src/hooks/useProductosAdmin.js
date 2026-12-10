import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listarProductosAdmin } from '../services/adminProductoService'
import { listarCategoriasAdmin } from '../services/categoriaService'
import { mensajeDeError } from '../services/authApi'
import { cerrarSesion, obtenerSesion } from '../services/usuarioService'

// Cada pantalla consulta el inventario real al entrar y permite volver a cargarlo.
export function useProductosAdmin() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  const peticion = useRef(0)
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    const actual = ++peticion.current
    setCargando(true)
    setError('')
    try {
      const respuestas = await Promise.all([
        listarProductosAdmin(token),
        listarCategoriasAdmin(token),
      ])
      if (actual !== peticion.current) return false
      if (respuestas.some((respuesta) => respuesta.status === 401)) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return false
      }
      for (const respuesta of respuestas) {
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta,
            respuesta.status === 403 ? 'Tu cuenta no tiene permiso para administrar productos.' : 'No se pudo cargar el inventario.'))
        }
      }
      const [listaProductos, listaCategorias] = respuestas.map((respuesta) => respuesta.data)
      const nombres = new Map(listaCategorias.map((categoria) => [categoria.id, categoria.nombre]))
      setCategorias(listaCategorias)
      setProductos(listaProductos.map((producto) => ({
        ...producto,
        categoria: nombres.get(producto.categoriaId) ?? 'Categoría no disponible',
      })))
      return true
    } catch (fallo) {
      if (actual === peticion.current) setError(fallo.message || 'No se pudo cargar el inventario.')
      return false
    } finally {
      if (actual === peticion.current) setCargando(false)
    }
  }, [token, navigate])

  useEffect(() => {
    recargar()
    return () => { peticion.current += 1 }
  }, [recargar])

  return { productos, categorias, cargando, error, setError, recargar }
}

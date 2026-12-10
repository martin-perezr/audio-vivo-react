import { useEffect, useState } from 'react'
import { listarCategorias } from '../services/categoriaService'

export function useCategorias() {
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    listarCategorias()
      .then((datos) => {
        if (activo) setCategorias(datos)
      })
      .catch((problema) => {
        if (activo) setError(problema.message)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  return { categorias, cargando, error }
}
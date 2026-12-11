import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mensajeDeError } from '../services/authApi'
import { cerrarSesion, obtenerSesion } from '../services/usuarioService'

export function useDatosAdmin(pedir, porDefecto) {
  const navigate = useNavigate()
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' })

  const consultar = useCallback(async () => {
    try {
      const respuesta = await pedir(obtenerSesion()?.token)
      if (respuesta.status === 200) return { datos: respuesta.data, cargando: false, error: '' }
      if (respuesta.status === 401) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return { datos: null, cargando: false, error: '' }
      }
      if (respuesta.status === 403) {
        return { datos: null, cargando: false, error: 'Tu cuenta no tiene permiso para ver esta información.' }
      }
      return { datos: null, cargando: false, error: mensajeDeError(respuesta, porDefecto) }
    } catch {
      return { datos: null, cargando: false, error: porDefecto }
    }
  }, [navigate, pedir, porDefecto])

  useEffect(() => {
    let vigente = true
    consultar().then((nuevo) => {
      if (vigente) setEstado(nuevo)
    })
    return () => {
      vigente = false
    }
  }, [consultar])

  return estado
}
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { revalidarSesion } from '../services/usuarioService'


export function RutaProtegida({ rol }) {
  const location = useLocation()
  // undefined = todavía se está confirmando la sesión con el backend.
  const [sesion, setSesion] = useState(undefined)

  useEffect(() => {
    let vigente = true
    revalidarSesion().then((resultado) => {
      if (vigente) setSesion(resultado)
    })
    return () => { vigente = false }
  }, [])

  if (sesion === undefined) return <p role="status" className="p-4">Verificando sesión…</p>
  if (!sesion) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  if (rol && sesion.rol !== rol) return <Navigate to="/" replace />

  return <Outlet />
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { mensajeDeError } from '../services/authApi'
import {
  actualizarSesion,
  cerrarSesion,
  modificarPerfil,
  obtenerPerfil,
  obtenerSesion,
} from '../services/usuarioService'
import { validarCorreo, validarNombre } from '../utils/Validaciones'
import './InicioSesion.css'
const TEXTO_ROL = { CLIENTE: 'Cliente', VENDEDOR: 'Vendedor', ADMIN: 'Administrador' }
export default function Perfil() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina('Mi perfil')
  const [datos, setDatos] = useState({ nombre: '', correo: '' })
  const [rol, setRol] = useState('')
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  useEffect(() => {
    let vigente = true
    obtenerPerfil(token)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status !== 200) {
          throw new Error(mensajeDeError(respuesta, 'No se pudo cargar tu perfil.'))
        }
        setDatos({ nombre: respuesta.data.nombre, correo: respuesta.data.correo })
        setRol(respuesta.data.rol)
      })
      .catch((fallo) => {
        if (vigente) setError(fallo.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [token, navigate])
  function cambiar(campo) {
    return (e) => setDatos({ ...datos, [campo]: e.target.value })
  }
  async function guardar(evento) {
    evento.preventDefault()
    setMensaje('')
    setError('')
    const nuevosErrores = { nombre: validarNombre(datos.nombre), correo:
validarCorreo(datos.correo) }
    setErrores(nuevosErrores)
    if (nuevosErrores.nombre || nuevosErrores.correo) return
    const limpios = { nombre: datos.nombre.trim(), correo: datos.correo.trim().toLowerCase() }
    setGuardando(true)
    try {
      const respuesta = await modificarPerfil(limpios, token)
      if (respuesta.status === 401) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return
      }
      if (respuesta.status === 409) {
        setError('Ese correo ya está registrado por otra cuenta.')
        return
      }
      if (respuesta.status !== 204) {
        setError(mensajeDeError(respuesta, 'No se pudieron guardar los cambios.'))
        return
      }
      actualizarSesion(limpios)
      setDatos(limpios)
      setMensaje('Tus datos se guardaron correctamente.')
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setGuardando(false)
    }
  }
  return (
    <PlantillaPublica>
      <section className="caja-login">
        <h1 className="h2 text-center mb-3">Mi perfil</h1>
        {cargando && <p role="status">Cargando tu perfil...</p>}
        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}
        {!cargando && (
          <Form noValidate onSubmit={guardar} aria-label="Datos personales">
            <Form.Group className="mb-3" controlId="perfil-nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                maxLength={100}
                value={datos.nombre}
                isInvalid={Boolean(errores.nombre)}
                onChange={cambiar('nombre')}
              />
              <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="perfil-correo">
              <Form.Label>Correo</Form.Label>
              <Form.Control
                type="email"
                maxLength={150}
                value={datos.correo}
                isInvalid={Boolean(errores.correo)}
                onChange={cambiar('correo')}
              />
              <Form.Control.Feedback type="invalid">{errores.correo}</Form.Control.Feedback>
            </Form.Group>
            <p className="mb-3">
              <strong>Rol:</strong> {TEXTO_ROL[rol] ?? rol}
            </p>
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </Form>
        )}
      </section>
    </PlantillaPublica>
  )
}

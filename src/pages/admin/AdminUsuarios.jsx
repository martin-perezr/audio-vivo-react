import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import {
  activarUsuario,
  cambiarRolUsuario,
  cerrarSesion,
  crearUsuario,
  desactivarUsuario,
  listarUsuarios,
  modificarUsuario,
  obtenerSesion,
  obtenerUsuario,
} from '../../services/usuarioService'

const ALTA_VACIA = { nombre: '', correo: '', password: '', rol: 'CLIENTE' }
const TEXTO_ROL = { CLIENTE: 'Cliente', VENDEDOR: 'Vendedor', ADMIN: 'Administrador' }

export default function AdminUsuarios() {
  const navigate = useNavigate()
  const sesion = obtenerSesion()
  const token = sesion?.token
  const [usuarios, setUsuarios] = useState([])
  const [edicion, setEdicion] = useState(null)
  const [alta, setAlta] = useState(null)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(true)
  useTituloPagina('Admin: usuarios')

  const comprobar = useCallback((respuesta, esperado) => {
    if (respuesta.status === esperado) return true
    if (respuesta.status === 401) {
      cerrarSesion()
      navigate('/login', { replace: true })
      return false
    }
    if (respuesta.status === 403) throw new Error('No tienes permiso para esta operación.')
    if (respuesta.status === 409) throw new Error('Ese correo ya está registrado.')
    if (respuesta.status === 404) throw new Error('El usuario ya no está disponible.')
    if (respuesta.status === 400) throw new Error('Revisa los datos ingresados.')
    throw new Error('No se pudo completar la operación.')
  }, [navigate])

  const cargarUsuarios = useCallback(async () => {
    const respuesta = await listarUsuarios(token)
    if (comprobar(respuesta, 200)) setUsuarios(respuesta.data)
  }, [comprobar, token])

  useEffect(() => {
    cargarUsuarios()
      .catch((error) => setError(error.message))
      .finally(() => setOcupado(false))
  }, [cargarUsuarios])

  async function ejecutar(accion) {
    setError('')
    setOcupado(true)
    try {
      await accion()
    } catch (error) {
      setError(error.message)
    } finally {
      setOcupado(false)
    }
  }

  function guardarCambio(id, operacion, cambio) {
    return ejecutar(async () => {
      if (comprobar(await operacion(), 204)) {
        setEdicion(null)
        setUsuarios((actuales) => actuales.map((u) => (u.id === id ? { ...u, ...cambio } : u)))
      }
    })
  }

  function editar(usuario) {
    setAlta(null)
    ejecutar(async () => {
      const respuesta = await obtenerUsuario(usuario.id, token)
      if (comprobar(respuesta, 200)) {
        setEdicion(respuesta.data)
        setUsuarios((actuales) => actuales.map((u) => (u.id === usuario.id ? respuesta.data : u)))
      }
    })
  }

  function guardar(evento) {
    evento.preventDefault()
    const datos = { nombre: edicion.nombre.trim(), correo: edicion.correo.trim() }
    guardarCambio(edicion.id, () => modificarUsuario(edicion.id, datos, token),
      { ...datos, correo: datos.correo.toLowerCase() })
  }

  function crear(evento) {
    evento.preventDefault()
    const datos = { ...alta, nombre: alta.nombre.trim(), correo: alta.correo.trim() }
    ejecutar(async () => {
      const respuesta = await crearUsuario(datos, token)
      if (comprobar(respuesta, 201)) {
        setAlta(null)
        setUsuarios((actuales) => [...actuales, respuesta.data])
      }
    })
  }

  function desactivar(usuario) {
    if (window.confirm(`¿Desactivar a ${usuario.nombre}?`)) {
      guardarCambio(usuario.id, () => desactivarUsuario(usuario.id, token), { activo: false })
    }
  }

  function activar(usuario) {
    guardarCambio(usuario.id, () => activarUsuario(usuario.id, token), { activo: true })
  }

  function cambiarRol(usuario, rol) {
    if (!window.confirm(`¿Cambiar el rol de ${usuario.nombre} a ${TEXTO_ROL[rol]}? Tendrá que volver a iniciar sesión.`)) return
    ejecutar(async () => {
      const respuesta = await cambiarRolUsuario(usuario.id, rol, token)
      if (respuesta.status === 409) throw new Error('No puedes cambiar tu propio rol.')
      if (comprobar(respuesta, 204)) {
        setUsuarios((actuales) => actuales.map((u) => (u.id === usuario.id ? { ...u, rol } : u)))
      }
    })
  }

  return (
    <PlantillaAdmin>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">Usuarios</h1>
        <Button disabled={ocupado || alta !== null}
          onClick={() => { setEdicion(null); setAlta(ALTA_VACIA) }}>Nuevo usuario</Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {ocupado && <p role="status">Cargando usuarios…</p>}

      {alta && (
        <Form onSubmit={crear} className="mb-4" aria-label="Nuevo usuario">
          <Form.Group className="mb-3" controlId="alta-nombre">
            <Form.Label>Nombre</Form.Label>
            <Form.Control required maxLength={100} value={alta.nombre}
              onChange={(e) => setAlta({ ...alta, nombre: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3" controlId="alta-correo">
            <Form.Label>Correo</Form.Label>
            <Form.Control required type="email" maxLength={150} value={alta.correo}
              onChange={(e) => setAlta({ ...alta, correo: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3" controlId="alta-password">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control required type="password" minLength={12} maxLength={128} value={alta.password}
              onChange={(e) => setAlta({ ...alta, password: e.target.value })} />
            <Form.Text>Mínimo 12 caracteres.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3" controlId="alta-rol">
            <Form.Label>Rol</Form.Label>
            <Form.Select value={alta.rol} onChange={(e) => setAlta({ ...alta, rol: e.target.value })}>
              <option value="CLIENTE">Cliente</option>
              <option value="VENDEDOR">Vendedor</option>
              <option value="ADMIN">Administrador</option>
            </Form.Select>
          </Form.Group>
          <Button type="submit" disabled={ocupado}>Crear</Button>{' '}
          <Button type="button" variant="secondary" disabled={ocupado}
            onClick={() => setAlta(null)}>Cancelar</Button>
        </Form>
      )}

      {edicion && (
        <Form onSubmit={guardar} className="mb-4" aria-label="Editar usuario">
          <Form.Group className="mb-3" controlId="usuario-nombre">
            <Form.Label>Nombre</Form.Label>
            <Form.Control required maxLength={100} value={edicion.nombre}
              onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3" controlId="usuario-correo">
            <Form.Label>Correo</Form.Label>
            <Form.Control required type="email" maxLength={150} value={edicion.correo}
              onChange={(e) => setEdicion({ ...edicion, correo: e.target.value })} />
          </Form.Group>
          <Button type="submit" disabled={ocupado}>Guardar</Button>{' '}
          <Button type="button" variant="secondary" disabled={ocupado}
            onClick={() => setEdicion(null)}>Cancelar</Button>
        </Form>
      )}

      <Table responsive>
        <thead>
          <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td>{usuario.nombre}</td>
              <td>{usuario.correo}</td>
              <td>
                <Form.Select size="sm" aria-label={`Rol de ${usuario.nombre}`} value={usuario.rol}
                  disabled={ocupado || usuario.id === sesion?.id}
                  onChange={(e) => cambiarRol(usuario, e.target.value)}>
                  <option value="CLIENTE">Cliente</option>
                  <option value="VENDEDOR">Vendedor</option>
                  <option value="ADMIN">Administrador</option>
                </Form.Select>
              </td>
              <td>{usuario.activo ? 'Activo' : 'Inactivo'}</td>
              <td>
                <Button size="sm" disabled={ocupado}
                  onClick={() => editar(usuario)}>Editar</Button>{' '}
                {usuario.rol === 'CLIENTE' && (
                  <>
                    <Button size="sm" variant="outline-secondary" disabled={ocupado}
                      onClick={() => navigate(`/admin/historial?usuarioId=${usuario.id}`)}>Ver pedidos</Button>{' '}
                  </>
                )}
                {usuario.activo ? (
                  <Button size="sm" variant="outline-danger"
                    disabled={ocupado || usuario.id === sesion?.id}
                    onClick={() => desactivar(usuario)}>Desactivar</Button>
                ) : (
                  <Button size="sm" variant="outline-success" disabled={ocupado}
                    onClick={() => activar(usuario)}>Activar</Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </PlantillaAdmin>
  )
}

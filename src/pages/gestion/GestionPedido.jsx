import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { ComprobantePedido } from '../../components/organisms/ComprobantePedido/ComprobantePedido'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { mensajeDeError } from '../../services/authApi'
import { cambiarEstadoPedido, obtenerPedidoGestion } from '../../services/gestionService'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import { siguienteEstado, validarCodigoSeguimiento } from '../../utils/estadosPedido'

export default function GestionPedido() {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina(`Gestión: pedido ${id}`)

  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [codigo, setCodigo] = useState('')
  const [errorCodigo, setErrorCodigo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')

  // Devuelve false si la sesión venció (y ya redirigió al login).
  const sesionVigente = useCallback((respuesta) => {
    if (respuesta.status !== 401) return true
    cerrarSesion()
    navigate('/login', { replace: true })
    return false
  }, [navigate])

  const cargar = useCallback(async () => {
    const respuesta = await obtenerPedidoGestion(id, token)
    if (!sesionVigente(respuesta)) return
    if (respuesta.status === 404) throw new Error(`El pedido N° ${id} no existe.`)
    if (respuesta.status === 403) throw new Error('Tu cuenta no tiene permiso para gestionar pedidos.')
    if (respuesta.status !== 200 || !respuesta.data) {
      throw new Error(mensajeDeError(respuesta, 'No se pudo cargar el pedido.'))
    }
    setPedido({
      ...respuesta.data,
      fecha: new Date(respuesta.data.fecha).toLocaleString('es-CL'),
    })
  }, [id, token, sesionVigente])

  useEffect(() => {
    let vigente = true
    cargar()
      .catch((fallo) => {
        if (vigente) setError(fallo.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [cargar])

  const paso = pedido ? siguienteEstado(pedido) : null

  async function avanzar(evento) {
    evento.preventDefault()
    setError('')
    setAviso('')

    if (paso.pideCodigo) {
      const problema = validarCodigoSeguimiento(codigo)
      setErrorCodigo(problema)
      if (problema) return
    }

    setGuardando(true)
    try {
      const respuesta = await cambiarEstadoPedido(
        id,
        paso.estado,
        paso.pideCodigo ? codigo.trim() : null,
        token
      )
      if (!sesionVigente(respuesta)) return
      if (respuesta.status === 409) {
        throw new Error('El pedido ya cambió de estado. Se muestran los datos actualizados.')
      }
      if (respuesta.status === 400) {
        throw new Error(mensajeDeError(respuesta, 'Revisa el código de seguimiento.'))
      }
      if (respuesta.status !== 204) {
        throw new Error(mensajeDeError(respuesta, 'No se pudo cambiar el estado.'))
      }
      setCodigo('')
      setAviso('Estado actualizado.')
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      // Recarga siempre: tras un 409 también hay que mostrar el estado real.
      try {
        await cargar()
      } catch (fallo) {
        setError(fallo.message)
      }
      setGuardando(false)
    }
  }

  return (
    <PlantillaAdmin>
      <Button variant="link" className="px-0 mb-3" onClick={() => navigate('/gestion/pedidos')}>
        ← Volver a pedidos
      </Button>

      {cargando && <p role="status">Cargando pedido...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}

      {pedido && (
        <div className="d-flex flex-column gap-3">
          <Card>
            <Card.Body>
              <h2 className="h5">Estado del pedido</h2>
              {paso ? (
                <Form onSubmit={avanzar} noValidate>
                  {paso.pideCodigo && (
                    <Form.Group className="mb-3" controlId="codigo-seguimiento">
                      <Form.Label>Código de seguimiento</Form.Label>
                      <Form.Control
                        value={codigo}
                        maxLength={40}
                        placeholder="Ej.: CHX-123456"
                        isInvalid={Boolean(errorCodigo)}
                        onChange={(e) => setCodigo(e.target.value)}
                      />
                      <Form.Control.Feedback type="invalid">{errorCodigo}</Form.Control.Feedback>
                    </Form.Group>
                  )}
                  <Button type="submit" disabled={guardando}>
                    {guardando ? 'Guardando...' : paso.texto}
                  </Button>
                </Form>
              ) : (
                <p className="mb-0">Pedido entregado: no tiene más cambios de estado.</p>
              )}
            </Card.Body>
          </Card>

          <ComprobantePedido pedido={pedido} />
          <div><Button variant="outline-secondary" onClick={() => window.print()}>Imprimir comprobante</Button></div>
        </div>
      )}
    </PlantillaAdmin>
  )
}

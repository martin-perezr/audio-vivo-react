import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaHistorial } from '../../components/organisms/TablaHistorial/TablaHistorial'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { mensajeDeError } from '../../services/authApi'
import { listarPedidosGestion } from '../../services/gestionService'
import { cerrarSesion, listarUsuarios, obtenerSesion } from '../../services/usuarioService'
import { resumenCliente } from '../../utils/historial'
import { formatoPrecio } from '../../utils/formatoPrecio'
export default function AdminHistorial() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  const [parametros, setParametros] = useSearchParams()
  useTituloPagina('Admin: historial')
  const [clientes, setClientes] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const usuarioId = parametros.get('usuarioId') ?? String(clientes[0]?.id ?? '')
  useEffect(() => {
    let vigente = true
    listarUsuarios(token)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta, 'No se pudieron cargar los clientes.'))
        }
        const lista = respuesta.data.filter((u) => u.rol === 'CLIENTE')
        setClientes(lista)
        if (lista.length === 0) setCargando(false)
      })
      .catch((fallo) => {
        if (vigente) {
          setError(fallo.message)
          setCargando(false)
        }
      })
    return () => {
      vigente = false
    }
  }, [token, navigate])
  useEffect(() => {
    if (!usuarioId) return
    let vigente = true
    listarPedidosGestion(token, usuarioId)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta, 'No se pudo cargar el historial.'))
        }
        setError('')
        setPedidos(respuesta.data)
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
  }, [token, usuarioId])
  const resumen = resumenCliente(pedidos)
  return (
    <PlantillaAdmin>
      <h1 className="h2 mb-3">Historial por cliente</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && !error && <p role="status">Cargando historial...</p>}
      {!cargando && clientes.length === 0 && !error && <p>Todavía no hay clientes registrados.</p>}
      {clientes.length > 0 && (
        <>
          <Form.Group controlId="cliente" className="mb-3">
            <Form.Label className="fw-bold">Cliente</Form.Label>
            <Form.Select
              value={usuarioId}
              onChange={(e) => setParametros({ usuarioId: e.target.value })}
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre} ({c.correo})</option>
              ))}
            </Form.Select>
          </Form.Group>
          {!cargando && (
            <>
              <p>
                {resumen.cantidad} {resumen.cantidad === 1 ? 'pedido' : 'pedidos'} · Total comprado: {formatoPrecio(resumen.total)}
              </p>
              {pedidos.length === 0 ? (
                <p>Este cliente todavía no tiene pedidos.</p>
              ) : (
                <TablaHistorial pedidos={pedidos} onVer={(id) => navigate(`/gestion/pedidos/${id}`)} />
              )}
            </>
          )}
        </>
      )}
    </PlantillaAdmin>
  )
}

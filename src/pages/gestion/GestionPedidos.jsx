import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { mensajeDeError } from '../../services/authApi'
import { listarPedidosGestion } from '../../services/gestionService'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import { formatoPrecio } from '../../utils/formatoPrecio'
import { TEXTO_ESTADO } from '../../utils/estadosPedido'

const COLOR_ESTADO = {
  preparacion: 'warning',
  despachado: 'info',
  entregado: 'success',
}

export default function GestionPedidos() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina('Gestión: pedidos')

  const [pedidos, setPedidos] = useState([])
  const [filtro, setFiltro] = useState('pendientes')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    listarPedidosGestion(token)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status === 403) {
          throw new Error('Tu cuenta no tiene permiso para gestionar pedidos.')
        }
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta, 'No se pudieron cargar los pedidos.'))
        }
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
  }, [token, navigate])

  const visibles = pedidos.filter((pedido) => {
    if (filtro === 'todos') return true
    if (filtro === 'pendientes') return pedido.estado !== 'entregado'
    return pedido.estado === filtro
  })

  return (
    <PlantillaAdmin>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h2 mb-0">Pedidos</h1>
        <Form.Group controlId="filtro-estado" className="d-flex align-items-center gap-2">
          <Form.Label className="mb-0">Mostrar</Form.Label>
          <Form.Select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="pendientes">Pendientes</option>
            <option value="preparacion">En preparación</option>
            <option value="despachado">Despachados</option>
            <option value="entregado">Entregados</option>
            <option value="todos">Todos</option>
          </Form.Select>
        </Form.Group>
      </div>

      {cargando && <p role="status">Cargando pedidos...</p>}
      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && (
        <Table striped bordered responsive>
          <thead>
            <tr>
              <th>N°</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Entrega</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Seguimiento</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((pedido) => (
              <tr key={pedido.id}>
                <td>{pedido.id}</td>
                <td>{new Date(pedido.fecha).toLocaleString('es-CL')}</td>
                <td>
                  {pedido.cliente}
                  <br />
                  <small className="text-muted">{pedido.correo}</small>
                </td>
                <td>{pedido.entrega === 'despacho' ? 'Despacho' : 'Retiro'}</td>
                <td>{formatoPrecio(pedido.total)}</td>
                <td>
                  <Badge bg={COLOR_ESTADO[pedido.estado] ?? 'secondary'}>
                    {TEXTO_ESTADO[pedido.estado] ?? pedido.estado}
                  </Badge>
                </td>
                <td>{pedido.codigoSeguimiento ?? '—'}</td>
                <td>
                  <Button size="sm" onClick={() => navigate(`/gestion/pedidos/${pedido.id}`)}>
                    Gestionar
                  </Button>
                </td>
              </tr>
            ))}
            {visibles.length === 0 && (
              <tr>
                <td colSpan="8">No hay pedidos para mostrar.</td>
              </tr>
            )}
          </tbody>
        </Table>
      )}
    </PlantillaAdmin>
  )
}

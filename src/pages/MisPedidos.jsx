import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Card from 'react-bootstrap/Card'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { EstadoPedido } from '../components/molecules/EstadoPedido/EstadoPedido'
import { Boton } from '../components/atoms/Boton/Boton'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { obtenerSesion, cerrarSesion } from '../services/usuarioService'
import { solicitarApi } from '../services/authApi'
import { formatoPrecio } from '../utils/formatoPrecio'

export default function MisPedidos() {
  useTituloPagina('Mis pedidos')

  const navigate = useNavigate()
  const token = obtenerSesion()?.token

  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargarPedidos() {
      setCargando(true)
      setError('')
      setPedidos([])

      try {
        if (!token) {
          navigate('/login', { replace: true })
          return
        }

        const respuesta = await solicitarApi(
          'GET',
          '/pedidos/mis',
          { token }
        )

        if (!vigente) return

        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }

        if (respuesta.status === 403) {
          throw new Error(
            'Tu cuenta no tiene permiso para consultar pedidos de cliente.'
          )
        }

        if (
          respuesta.status !== 200 ||
          !Array.isArray(respuesta.data)
        ) {
          throw new Error('No se pudieron cargar tus pedidos.')
        }

        setPedidos(respuesta.data)
      } catch (error) {
        if (vigente) {
          setError(error.message || 'No se pudieron cargar tus pedidos.')
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargarPedidos()

    return () => {
      vigente = false
    }
  }, [token, navigate])

  return (
    <PlantillaPublica>
      <h1 className="h2 mb-4">Mis pedidos</h1>

      {cargando && <p role="status">Cargando pedidos...</p>}

      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && pedidos.length === 0 && (
        <p>Todavía no tienes pedidos.</p>
      )}

      {pedidos.map((pedido) => (
        <Card key={pedido.id} className="mb-3">
          <Card.Body>
            <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
              <h2 className="h5 mb-0">Pedido N° {pedido.id}</h2>

              <span>
                {new Date(pedido.fecha).toLocaleString('es-CL')}
                {' · '}
                {formatoPrecio(pedido.total)}
              </span>
            </div>

            <p className="mb-2">
              {pedido.entrega === 'despacho' ? 'Despacho a domicilio' : 'Retiro en tienda'}
              {' · '}
              {pedido.cantidadItems} {pedido.cantidadItems === 1 ? 'producto' : 'productos'}
            </p>

            {pedido.codigoSeguimiento && (
              <p className="mb-2">
                <strong>Código de seguimiento:</strong> {pedido.codigoSeguimiento}
              </p>
            )}

            <EstadoPedido estado={pedido.estado} />

            <Boton
              variante="filtro"
              onClick={() => navigate(`/mis-pedidos/${pedido.id}`)}
            >
              Ver comprobante
            </Boton>
          </Card.Body>
        </Card>
      ))}
    </PlantillaPublica>
  )
}

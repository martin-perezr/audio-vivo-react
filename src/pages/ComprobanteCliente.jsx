import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { ComprobantePedido } from '../components/organisms/ComprobantePedido/ComprobantePedido'
import { Boton } from '../components/atoms/Boton/Boton'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { obtenerSesion, cerrarSesion } from '../services/usuarioService'
import { solicitarApi, mensajeDeError } from '../services/authApi'


export default function ComprobanteCliente() {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina(`Comprobante ${id}`)

  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)
      setError('')
      setPedido(null)

      if (!token) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const respuesta = await solicitarApi('GET', `/pedidos/${id}`, { token })
        if (!vigente) return

        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status === 404) {
          throw new Error(`No encontramos el pedido N° ${id} entre tus compras.`)
        }
        if (respuesta.status === 403) {
          throw new Error('Tu cuenta no tiene permiso para consultar pedidos de cliente.')
        }
        if (respuesta.status !== 200 || !respuesta.data) {
          throw new Error(mensajeDeError(respuesta, 'No se pudo cargar el comprobante.'))
        }

        setPedido({
          ...respuesta.data,
          fecha: new Date(respuesta.data.fecha).toLocaleString('es-CL'),
        })
      } catch (e) {
        if (vigente) setError(e.message || 'No se pudo cargar el comprobante.')
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [id, token, navigate])

  return (
    <PlantillaPublica>
      {cargando && <p role="status">Cargando comprobante...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {pedido && <ComprobantePedido pedido={pedido} />}

      <div className="d-flex flex-wrap gap-2 mt-3">
        <Boton variante="filtro" onClick={() => navigate('/mis-pedidos')}>
          Volver a mis pedidos
        </Boton>
        {pedido && <Boton onClick={() => window.print()}>Imprimir comprobante</Boton>}
      </div>
    </PlantillaPublica>
  )
}

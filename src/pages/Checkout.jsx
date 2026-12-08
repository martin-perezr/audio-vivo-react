import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { FormularioCheckout } from '../components/organisms/FormularioCheckout/FormularioCheckout'
import { ResumenCompra } from '../components/organisms/ResumenCompra/ResumenCompra'
import { Boton } from '../components/atoms/Boton/Boton'
import { useCarrito } from '../context/CarritoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { obtenerSesion, cerrarSesion } from '../services/usuarioService'
import { solicitarApi } from '../services/authApi'

export default function Checkout() {
  useTituloPagina('Checkout')

  const navigate = useNavigate()
  const carrito = useCarrito()
  const sesion = obtenerSesion()

  const enProceso = useRef(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [pedidoCreado, setPedidoCreado] = useState(null)

  async function confirmar(datos) {
    if (enProceso.current) return

    const token = obtenerSesion()?.token

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    enProceso.current = true
    setEnviando(true)
    setError('')

    try {
      const respuesta = await solicitarApi('POST', '/pedidos', {
        token,
        data: {
          nombre: datos.nombre.trim(),
          apellidos: datos.apellidos.trim(),
          correo: datos.correo.trim(),
          entrega: datos.entrega.toUpperCase(),
          direccion:
            datos.entrega === 'despacho'
              ? datos.direccion.trim()
              : null,
          comuna:
            datos.entrega === 'despacho'
              ? datos.comuna.trim()
              : null,
          items: carrito.items.map((item) => ({
            id: Number(item.id),
            cantidad: Number(item.cantidad),
          })),
        },
      })

      if (respuesta.status === 401) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return
      }

      if (respuesta.status === 201) {
        setPedidoCreado(respuesta.data)
        carrito.vaciar()
        return
      }

      const mensajes = {
        400: 'Revisa los datos del pedido y las cantidades.',
        403: 'Debes iniciar sesión con una cuenta de cliente.',
        404: 'Uno de los productos ya no está disponible.',
        409: 'El stock cambió o no alcanza para completar el pedido.',
      }

      setError(
        mensajes[respuesta.status] || 'No se pudo crear el pedido.'
      )
    } catch (error) {
      setError(
        `${error.message || 'No se recibió respuesta del servidor.'} ` +
        'Revisa Mis pedidos antes de volver a confirmar la compra.'
      )
    } finally {
      enProceso.current = false
      setEnviando(false)
    }
  }

  if (pedidoCreado) {
    return (
      <PlantillaPublica>
        <Alert variant="success">
          <h1 className="h3">¡Pedido creado!</h1>
          <p className="mb-0">
            Tu pedido N° {pedidoCreado.id} quedó registrado.
          </p>
        </Alert>

        <div className="d-flex flex-wrap gap-2">
          <Boton onClick={() => navigate(`/mis-pedidos/${pedidoCreado.id}`)}>
            Ver comprobante
          </Boton>
          <Boton variante="filtro" onClick={() => navigate('/mis-pedidos')}>
            Ver mis pedidos
          </Boton>

          <Boton
            variante="filtro"
            onClick={() => navigate('/catalogo')}
          >
            Seguir comprando
          </Boton>
        </div>
      </PlantillaPublica>
    )
  }

  if (carrito.items.length === 0) {
    return (
      <PlantillaPublica>
        <div className="text-center my-5">
          <h1 className="h2">No hay productos para pagar</h1>
          <Boton onClick={() => navigate('/catalogo')}>
            Ir al catálogo
          </Boton>
        </div>
      </PlantillaPublica>
    )
  }

  return (
    <PlantillaPublica>
      <h1 className="h2 mb-4">Confirmar compra</h1>

      {error && (
        <Alert variant="danger">
          <p>{error}</p>
          <Boton onClick={() => navigate('/mis-pedidos')}>
            Ver mis pedidos
          </Boton>
        </Alert>
      )}

      {enviando && <p role="status">Guardando pedido...</p>}

      <Row className="g-4">
        <Col xs={12} md={7}>
          <fieldset disabled={enviando}>
            <FormularioCheckout
              inicial={sesion ?? {}}
              onConfirmar={confirmar}
            />
          </fieldset>
        </Col>

        <Col xs={12} md={5}>
          <h2 className="h5">Resumen</h2>
          <ResumenCompra
            items={carrito.items}
            total={carrito.total}
          />
        </Col>
      </Row>
    </PlantillaPublica>
  )
}

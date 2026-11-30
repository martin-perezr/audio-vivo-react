import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { Precio } from '../components/atoms/Precio/Precio'
import { EtiquetaStock } from '../components/atoms/EtiquetaStock/EtiquetaStock'
import { Boton } from '../components/atoms/Boton/Boton'
import { useCarrito } from '../context/CarritoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { solicitarApi } from '../services/authApi'
import { hayStock } from '../utils/stock'

export default function DetalleProducto() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { agregar } = useCarrito()

  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useTituloPagina(producto?.nombre ?? 'Detalle del producto')

  useEffect(() => {
    let vigente = true

    async function cargarProducto() {
      setCargando(true)
      setError('')
      setProducto(null)

      try {
        const respuesta = await solicitarApi(
          'GET',
          '/catalogo/productos'
        )

        if (!vigente) return

        if (
          respuesta.status !== 200 ||
          !Array.isArray(respuesta.data)
        ) {
          throw new Error('No se pudo cargar el producto.')
        }

        const encontrado = respuesta.data.find(
          (producto) => producto.id === Number(id)
        )

        setProducto(encontrado ?? null)
      } catch (error) {
        if (vigente) {
          setError(error.message || 'No se pudo cargar el producto.')
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargarProducto()

    return () => {
      vigente = false
    }
  }, [id])

  if (cargando) {
    return (
      <PlantillaPublica>
        <p role="status">Cargando producto...</p>
      </PlantillaPublica>
    )
  }

  if (error) {
    return (
      <PlantillaPublica>
        <Alert variant="danger">{error}</Alert>
        <Boton onClick={() => navigate('/catalogo')}>
          Ir al catálogo
        </Boton>
      </PlantillaPublica>
    )
  }

  if (!producto) {
    return (
      <PlantillaPublica>
        <h1 className="h2">Producto no encontrado</h1>
        <p>El producto solicitado no está disponible.</p>
        <Boton onClick={() => navigate('/catalogo')}>
          Ir al catálogo
        </Boton>
      </PlantillaPublica>
    )
  }

  return (
    <PlantillaPublica>
      <div className="row g-4 align-items-center">
        <div className="col-12 col-md-6">
          <img
            className="img-fluid rounded"
            src={producto.imagen}
            alt={producto.nombre}
          />
        </div>

        <div className="col-12 col-md-6 d-flex flex-column gap-2">
          <h1 className="h2">{producto.nombre}</h1>

          <p className="mb-0">
            {producto.marca} · {producto.modelo}
          </p>

          <p className="mb-0">
            Categoría: {producto.categoria}
          </p>

          <p>{producto.descripcion}</p>

          <Precio valor={producto.precio} />
          <EtiquetaStock stock={producto.stock} />

          <Boton
            deshabilitado={!hayStock(producto)}
            onClick={() => agregar(producto)}
          >
            Agregar al carrito
          </Boton>

          <Boton
            variante="filtro"
            onClick={() => navigate('/catalogo')}
          >
            Volver al catálogo
          </Boton>
        </div>
      </div>
    </PlantillaPublica>
  )
}

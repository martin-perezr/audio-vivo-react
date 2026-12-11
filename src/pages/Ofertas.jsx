import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { CatalogoProductos } from '../components/organisms/CatalogoProductos/CatalogoProductos'
import { useCarrito } from '../context/CarritoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { solicitarApi } from '../services/authApi'
import { esOferta } from '../utils/ofertas'
export default function Ofertas() {
  const navigate = useNavigate()
  const { agregar } = useCarrito()
  useTituloPagina('Ofertas')
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let vigente = true
    solicitarApi('GET', '/catalogo/productos')
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error('No se pudieron cargar las ofertas.')
        }
        setProductos(respuesta.data.filter(esOferta))
      })
      .catch((fallo) => {
        if (vigente) setError(fallo.message || 'No se pudieron cargar las ofertas.')
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [])
  return (
    <PlantillaPublica>
      <h1 className="h2 text-center mb-2">Ofertas</h1>
      <p className="text-center mb-4">Productos con precio rebajado.</p>
      {cargando && <p role="status">Cargando ofertas...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && (
        productos.length === 0 ? (
          <p className="text-center my-5">Por ahora no hay productos en oferta.</p>
        ) : (
          <CatalogoProductos
            productos={productos}
            onAgregar={agregar}
            onVer={(id) => navigate(`/producto/${id}`)}
          />
        )
      )}
    </PlantillaPublica>
  )
}

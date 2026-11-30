import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { FiltroCategoria } from '../components/molecules/FiltroCategoria/FiltroCategoria'
import { CatalogoProductos } from '../components/organisms/CatalogoProductos/CatalogoProductos'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { useCarrito } from '../context/CarritoContext'
import { solicitarApi } from '../services/authApi'

export default function Catalogo() {
  const navigate = useNavigate()
  const { slug = '' } = useParams()
  const { agregar } = useCarrito()

  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const categoria = categorias.find((c) => c.slug === slug)

  useTituloPagina(categoria ? categoria.nombre : 'Catálogo')

  const visibles = categoria
    ? productos.filter((p) => p.categoria === categoria.nombre)
    : productos

  useEffect(() => {
    let vigente = true

    async function cargarCatalogo() {
      try {
        const [respuestaProductos, respuestaCategorias] =
          await Promise.all([
            solicitarApi('GET', '/catalogo/productos'),
            solicitarApi('GET', '/catalogo/categorias'),
          ])

        if (!vigente) return

        if (
          respuestaProductos.status !== 200 ||
          respuestaCategorias.status !== 200 ||
          !Array.isArray(respuestaProductos.data) ||
          !Array.isArray(respuestaCategorias.data)
        ) {
          throw new Error('No se pudo cargar el catálogo.')
        }

        setProductos(respuestaProductos.data)
        setCategorias(respuestaCategorias.data)
      } catch (error) {
        if (vigente) {
          setError(error.message || 'No se pudo cargar el catálogo.')
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargarCatalogo()

    return () => {
      vigente = false
    }
  }, [])

  function elegirCategoria(nuevoSlug) {
    navigate(nuevoSlug ? `/categoria/${nuevoSlug}` : '/catalogo')
  }

  return (
    <PlantillaPublica>
      <h1 className="h2 text-center mb-4">
        {categoria ? categoria.nombre : 'Catálogo completo'}
      </h1>

      {cargando && <p role="status">Cargando catálogo...</p>}

      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && (
        <>
          <FiltroCategoria
            categorias={categorias}
            activa={slug}
            onElegir={elegirCategoria}
          />

          <CatalogoProductos
            productos={visibles}
            onAgregar={agregar}
            onVer={(id) => navigate(`/producto/${id}`)}
          />
        </>
      )}
    </PlantillaPublica>
  )
}
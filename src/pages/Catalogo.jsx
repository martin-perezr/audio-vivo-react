import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { FiltroCategoria } from '../components/molecules/FiltroCategoria/FiltroCategoria'
import { CatalogoProductos } from '../components/organisms/CatalogoProductos/CatalogoProductos'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { useCarrito } from '../context/CarritoContext'
import { solicitarApi } from '../services/authApi'
import { buscarProductos } from '../utils/busqueda'

export default function Catalogo() {
  const navigate = useNavigate()
  const { slug = '' } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const consulta = parametros.get('q') ?? ''
  const { agregar } = useCarrito()

  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const categoria = categorias.find((c) => c.slug === slug)

  useTituloPagina(categoria ? categoria.nombre : 'Catálogo')

  const deCategoria = categoria
    ? productos.filter((p) => p.categoria === categoria.nombre)
    : productos
  const visibles = buscarProductos(deCategoria, consulta)

  useEffect(() => {
    let vigente = true

    async function cargarCatalogo() {
      try {
        const [respuestaProductos, respuestaCategorias] = await Promise.all([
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
    const destino = nuevoSlug ? `/categoria/${nuevoSlug}` : '/catalogo'
    navigate(consulta ? `${destino}?q=${encodeURIComponent(consulta)}` : destino)
  }

  function buscar(texto) {
    setParametros(texto ? { q: texto } : {}, { replace: true })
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
          <Form.Control
            type="search"
            className="mb-3"
            placeholder="Buscar por nombre, marca o código"
            aria-label="Buscar productos"
            value={consulta}
            onChange={(e) => buscar(e.target.value)}
          />

          <FiltroCategoria
            categorias={categorias}
            activa={slug}
            onElegir={elegirCategoria}
          />

          {consulta && visibles.length === 0 ? (
            <p className="text-center my-5">
              No encontramos productos para "{consulta}".
            </p>
          ) : (
            <CatalogoProductos
              productos={visibles}
              onAgregar={agregar}
              onVer={(id) => navigate(`/producto/${id}`)}
            />
          )}
        </>
      )}
    </PlantillaPublica>
  )
}
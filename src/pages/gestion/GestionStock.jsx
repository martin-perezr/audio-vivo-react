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
import { actualizarStock, listarProductosGestion } from '../../services/gestionService'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import { esStockCritico, STOCK_MAXIMO, validarStock } from '../../utils/stock'

export default function GestionStock() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina('Gestión: stock')

  const [productos, setProductos] = useState([])
  const [valores, setValores] = useState({})
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardandoId, setGuardandoId] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  function sesionVencida(respuesta) {
    if (respuesta.status !== 401) return false
    cerrarSesion()
    navigate('/login', { replace: true })
    return true
  }

  useEffect(() => {
    let vigente = true

    listarProductosGestion(token)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status === 403) {
          throw new Error('Tu cuenta no tiene permiso para gestionar el stock.')
        }
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta, 'No se pudieron cargar los productos.'))
        }
        setProductos(respuesta.data)
        setValores(Object.fromEntries(respuesta.data.map((p) => [p.id, String(p.stock)])))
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

  async function guardar(producto) {
    setError('')
    setAviso('')

    const valor = valores[producto.id] ?? ''
    const problema = validarStock(valor)
    if (problema) {
      setError(`${producto.nombre}: ${problema}`)
      return
    }

    const stock = Number(valor)
    setGuardandoId(producto.id)
    try {
      const respuesta = await actualizarStock(producto.id, stock, token)
      if (sesionVencida(respuesta)) return
      if (respuesta.status === 404) throw new Error(`${producto.nombre} ya no existe.`)
      if (respuesta.status !== 204) {
        throw new Error(mensajeDeError(respuesta, `No se pudo actualizar el stock de ${producto.nombre}.`))
      }
      // Actualiza la fila sin volver a pedir toda la lista.
      setProductos((actuales) => actuales.map((p) => (p.id === producto.id ? { ...p, stock } : p)))
      setValores((actuales) => ({ ...actuales, [producto.id]: String(stock) }))
      setAviso(`Stock de ${producto.nombre} actualizado a ${stock}.`)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setGuardandoId(null)
    }
  }

  const texto = busqueda.trim().toLowerCase()
  const visibles = productos.filter((p) =>
    !texto || p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto)
  )

  return (
    <PlantillaAdmin>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h2 mb-0">Stock</h1>
        <Form.Control
          type="search"
          aria-label="Buscar producto"
          placeholder="Buscar por nombre o código"
          style={{ maxWidth: '18rem' }}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && <p role="status">Cargando productos...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}

      {!cargando && productos.length > 0 && (
        <Table striped bordered responsive>
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Stock actual</th>
              <th>Nuevo stock</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((producto) => {
              const cambio = valores[producto.id] !== String(producto.stock)
              return (
                <tr key={producto.id}>
                  <td>{producto.codigo}</td>
                  <td>
                    {producto.nombre}{' '}
                    {!producto.activo && <Badge bg="secondary">Inactivo</Badge>}
                  </td>
                  <td>
                    {producto.stock}{' '}
                    {producto.stock === 0 && <Badge bg="danger">Sin stock</Badge>}
                    {esStockCritico(producto) && <Badge bg="warning" text="dark">Crítico</Badge>}
                  </td>
                  <td style={{ maxWidth: '8rem' }}>
                    <Form.Control
                      type="number"
                      min="0"
                      max={STOCK_MAXIMO}
                      aria-label={`Nuevo stock de ${producto.nombre}`}
                      value={valores[producto.id] ?? ''}
                      onChange={(e) => setValores({ ...valores, [producto.id]: e.target.value })}
                    />
                  </td>
                  <td>
                    <Button
                      size="sm"
                      disabled={!cambio || guardandoId !== null}
                      onClick={() => guardar(producto)}
                    >
                      {guardandoId === producto.id ? 'Guardando...' : 'Guardar'}
                    </Button>
                  </td>
                </tr>
              )
            })}
            {visibles.length === 0 && (
              <tr>
                <td colSpan="5">Ningún producto coincide con la búsqueda.</td>
              </tr>
            )}
          </tbody>
        </Table>
      )}
    </PlantillaAdmin>
  )
}

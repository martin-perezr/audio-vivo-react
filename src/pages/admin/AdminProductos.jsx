import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Card from 'react-bootstrap/Card'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaProductos } from '../../components/organisms/TablaProductos/TablaProductos'
import { FormularioProducto } from '../../components/organisms/FormularioProducto/FormularioProducto'
import { Boton } from '../../components/atoms/Boton/Boton'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { mensajeDeError } from '../../services/authApi'
import { listarCategoriasAdmin } from '../../services/categoriaService'
import {
  activarProducto,
  crearProducto,
  desactivarProducto,
  editarProducto,
  listarProductosAdmin,
} from '../../services/productoService'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import { productoParaApi } from '../../utils/validacionesProducto'

export default function AdminProductos() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  useTituloPagina('Admin: productos')

  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const comprobar = useCallback((respuesta, esperado, porDefecto) => {
    if (respuesta.status === esperado) return true
    if (respuesta.status === 401) {
      cerrarSesion()
      navigate('/login', { replace: true })
      return false
    }
    if (respuesta.status === 403) throw new Error('Tu cuenta no tiene permiso para administrar productos.')
    if (respuesta.status === 409) throw new Error('Ya existe un producto con ese código.')
    if (respuesta.status === 404) throw new Error('El producto ya no existe.')
    throw new Error(mensajeDeError(respuesta, porDefecto))
  }, [navigate])

  const consultar = useCallback(async () => {
    const [respuestaProductos, respuestaCategorias] = await Promise.all([
      listarProductosAdmin(token),
      listarCategoriasAdmin(token),
    ])
    if (comprobar(respuestaProductos, 200, 'No se pudieron cargar los productos.') &&
        comprobar(respuestaCategorias, 200, 'No se pudieron cargar las categorías.')) {
      return { productos: respuestaProductos.data, categorias: respuestaCategorias.data }
    }
    return null
  }, [comprobar, token])

  function aplicar(datos) {
    if (!datos) return
    setProductos(datos.productos)
    setCategorias(datos.categorias)
  }

  useEffect(() => {
    let vigente = true
    consultar()
      .then((datos) => {
        if (vigente && datos) {
          setProductos(datos.productos)
          setCategorias(datos.categorias)
        }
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
  }, [consultar])

  async function ejecutar(accion, mensajeExito) {
    setError('')
    setAviso('')
    setOcupado(true)
    try {
      if (await accion()) {
        aplicar(await consultar())
        setAviso(mensajeExito)
      }
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setOcupado(false)
    }
  }

  function guardar(datos) {
    const cuerpo = productoParaApi(datos)
    ejecutar(async () => {
      const respuesta = editando.id
        ? await editarProducto(editando.id, cuerpo, token)
        : await crearProducto(cuerpo, token)
      const ok = comprobar(respuesta, editando.id ? 204 : 201, 'No se pudo guardar el producto.')
      if (ok) setEditando(null)
      return ok
    }, editando.id ? 'Producto actualizado.' : 'Producto creado.')
  }

  function cambiarEstado(producto) {
    if (producto.activo && !window.confirm(`¿Desactivar "${producto.nombre}"? Dejará de verse en el catálogo.`)) return
    ejecutar(async () => {
      const respuesta = producto.activo
        ? await desactivarProducto(producto.id, token)
        : await activarProducto(producto.id, token)
      return comprobar(respuesta, 204, 'No se pudo cambiar el estado del producto.')
    }, producto.activo ? 'Producto desactivado.' : 'Producto activado.')
  }

  return (
    <PlantillaAdmin>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h2 mb-0">Productos</h1>
        <Boton deshabilitado={cargando || ocupado} onClick={() => setEditando({})}>Nuevo producto</Boton>
      </div>

      {cargando && <p role="status">Cargando productos...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}

      {editando && (
        <Card className="mb-4">
          <Card.Body>
            <h2 className="h4 mb-3">{editando.id ? 'Editar producto' : 'Nuevo producto'}</h2>
            <FormularioProducto
              key={editando.id ?? 'nuevo'}
              inicial={editando}
              productos={productos}
              categorias={categorias}
              ocupado={ocupado}
              onGuardar={guardar}
              onCancelar={() => setEditando(null)}
            />
          </Card.Body>
        </Card>
      )}

      {!cargando && (
        <TablaProductos
          productos={productos}
          categorias={categorias}
          ocupado={ocupado}
          onEditar={setEditando}
          onCambiarEstado={cambiarEstado}
        />
      )}
    </PlantillaAdmin>
  )
}
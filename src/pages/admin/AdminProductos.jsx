import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Card from 'react-bootstrap/Card'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaProductos } from '../../components/organisms/TablaProductos/TablaProductos'
import { FormularioProducto } from '../../components/organisms/FormularioProducto/FormularioProducto'
import { Boton } from '../../components/atoms/Boton/Boton'
import { useProductosAdmin } from '../../hooks/useProductosAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { activarProductoAdmin, crearProductoAdmin, desactivarProductoAdmin, editarProductoAdmin } from '../../services/adminProductoService'
import { mensajeDeError } from '../../services/authApi'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'

export default function AdminProductos() {
  const navigate = useNavigate()
  const { productos, categorias, cargando, error, setError, recargar } = useProductosAdmin()
  const [editando, setEditando] = useState(null)
  const [porDesactivar, setPorDesactivar] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const enProceso = useRef(false)
  useTituloPagina('Admin: productos')

  async function ejecutar(accion, estado, mensaje, terminar) {
    if (enProceso.current) return
    enProceso.current = true
    setGuardando(true)
    setError('')
    setAviso('')
    try {
      const respuesta = await accion(obtenerSesion()?.token)
      if (respuesta.status === 401) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return
      }
      if (respuesta.status !== estado) {
        throw new Error(mensajeDeError(respuesta, respuesta.status === 403
          ? 'Tu cuenta no tiene permiso para modificar productos.'
          : 'No se pudo guardar el cambio.'))
      }
      terminar?.()
      setAviso(mensaje)
      await recargar()
    } catch (fallo) {
      setError(fallo.message || 'No se pudo guardar el cambio.')
    } finally {
      enProceso.current = false
      setGuardando(false)
    }
  }

  function guardar(datos) {
    const producto = {
      codigo: datos.codigo.trim(),
      categoriaId: Number(datos.categoriaId),
      nombre: datos.nombre.trim(),
      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      descripcion: datos.descripcion.trim(),
      imagen: datos.imagen.trim() || '/img/logo.png',
    }
    const id = editando.id
    return ejecutar(
      (token) => id ? editarProductoAdmin(id, producto, token) : crearProductoAdmin(producto, token),
      id ? 204 : 201,
      id ? 'Producto actualizado.' : 'Producto creado.',
      () => setEditando(null),
    )
  }

  return (
    <PlantillaAdmin>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h2 mb-0">Productos</h1>
        <Boton variante="filtro" deshabilitado={cargando || guardando} onClick={recargar}>Actualizar inventario</Boton>
        <Boton deshabilitado={cargando || guardando || categorias.length === 0}
          onClick={() => { setAviso(''); setEditando({}) }}>Nuevo producto</Boton>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {cargando && <p role="status">Cargando inventario...</p>}
      {guardando && <p role="status">Guardando cambio...</p>}
      {!cargando && !error && categorias.length === 0 && (
        <Alert variant="info">Crea una categoría antes de agregar productos.</Alert>
      )}
      <fieldset disabled={cargando || guardando}>
        {porDesactivar && (
          <Alert variant="warning" className="d-flex flex-wrap align-items-center gap-2">
            <span className="me-auto">¿Desactivar "{porDesactivar.nombre}"? Se ocultará del catálogo y podrás reactivarlo después.</span>
            <Boton variante="filtro" onClick={() => setPorDesactivar(null)}>Cancelar</Boton>
            <Boton onClick={() => ejecutar(
              (token) => desactivarProductoAdmin(porDesactivar.id, token),
              204, 'Producto desactivado.', () => setPorDesactivar(null),
            )}>Sí, desactivar</Boton>
          </Alert>
        )}
        {editando && (
          <Card className="mb-4">
            <Card.Body>
              <h2 className="h4 mb-3">{editando.id ? 'Editar producto' : 'Nuevo producto'}</h2>
              <FormularioProducto key={editando.id ?? 'nuevo'} inicial={editando}
                productos={productos} categorias={categorias}
                onGuardar={guardar} onCancelar={() => setEditando(null)} />
            </Card.Body>
          </Card>
        )}
        {!cargando && !error && (
          productos.length ? <TablaProductos productos={productos} onEditar={setEditando}
            onEliminar={setPorDesactivar} onActivar={(producto) => ejecutar(
              (token) => activarProductoAdmin(producto.id, token), 204, 'Producto reactivado.',
            )} /> : <p>Todavía no hay productos.</p>
        )}
      </fieldset>
    </PlantillaAdmin>
  )
}

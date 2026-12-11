import Table from 'react-bootstrap/Table'
import { Boton } from '../../atoms/Boton/Boton'
import { formatoPrecio } from '../../../utils/formatoPrecio'

export function TablaProductos(props) {
  const conAcciones = Boolean(props.onEditar && props.onCambiarEstado)
  const conPrecio = props.productos.some((p) => p.precio !== undefined)

  function nombreCategoria(producto) {
    return producto.categoria ?? props.categorias?.find((c) => c.id === producto.categoriaId)?.nombre ?? '—'
  }

  return (
    <Table striped bordered hover responsive className="align-middle">
      <thead>
        <tr>
          <th>Código</th>
          <th>Nombre</th>
          <th>Categoría</th>
          {conPrecio && <th>Precio</th>}
          <th>Stock</th>
          {conAcciones && <th>Estado</th>}
          {conAcciones && <th>Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {props.productos.map((producto) => (
          <tr key={producto.id}>
            <td>{producto.codigo}</td>
            <td>{producto.nombre}</td>
            <td>{nombreCategoria(producto)}</td>
            {conPrecio && <td>{formatoPrecio(producto.precio)}</td>}
            <td>{producto.stock}</td>
            {conAcciones && <td>{producto.activo ? 'Activo' : 'Inactivo'}</td>}
            {conAcciones && (
              <td>
                <div className="d-flex gap-2">
                  <Boton variante="filtro" deshabilitado={props.ocupado} onClick={() => props.onEditar(producto)}>
                    Editar
                  </Boton>
                  <Boton variante="filtro" deshabilitado={props.ocupado} onClick={() => props.onCambiarEstado(producto)}>
                    {producto.activo ? 'Desactivar' : 'Activar'}
                  </Boton>
                </div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
import Table from 'react-bootstrap/Table'
import { Boton } from '../../atoms/Boton/Boton'
import { formatoPrecio } from '../../../utils/formatoPrecio'

// Tabla de productos del panel. Si recibe onEditar y onEliminar, muestra los botones de acción.
export function TablaProductos(props) {
  const conAcciones = Boolean(props.onEditar && props.onEliminar)

  return (
    <Table striped bordered hover responsive className="align-middle">
      <thead>
        <tr>
          <th>Código</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Precio</th>
          <th>Stock</th>
          <th>Estado</th>
          {conAcciones && <th>Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {props.productos.map((producto) => (
          <tr key={producto.id}>
            <td>{producto.codigo}</td>
            <td>{producto.nombre}</td>
            <td>{producto.categoria}</td>
            <td>{formatoPrecio(producto.precio)}</td>
            <td>{producto.stock}</td>
            <td>{producto.activo === false ? 'Inactivo' : 'Activo'}</td>
            {conAcciones && (
              <td>
                <div className="d-flex gap-2">
                  <Boton variante="filtro" onClick={() => props.onEditar(producto)}>Editar</Boton>
                  {producto.activo === false && props.onActivar ? (
                    <Boton variante="filtro" onClick={() => props.onActivar(producto)}>Reactivar</Boton>
                  ) : (
                    <Boton variante="filtro" onClick={() => props.onEliminar(producto)}>Desactivar</Boton>
                  )}
                </div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

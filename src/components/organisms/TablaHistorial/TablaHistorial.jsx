import Table from 'react-bootstrap/Table'
import { Boton } from '../../atoms/Boton/Boton'
import { formatoPrecio } from '../../../utils/formatoPrecio'
import { TEXTO_ESTADO } from '../../../utils/estadosPedido'

export function TablaHistorial(props) {
  return (
    <Table striped bordered hover responsive className="align-middle">
      <thead>
        <tr>
          <th>N°</th>
          <th>Fecha</th>
          <th>Entrega</th>
          <th>Total</th>
          <th>Estado</th>
          <th>Comprobante</th>
        </tr>
      </thead>
      <tbody>
        {props.pedidos.map((pedido) => (
          <tr key={pedido.id}>
            <td>{pedido.id}</td>
            <td>{new Date(pedido.fecha).toLocaleDateString('es-CL')}</td>
            <td>{pedido.entrega === 'despacho' ? 'Despacho' : 'Retiro en tienda'}</td>
            <td>{formatoPrecio(pedido.total)}</td>
            <td>{TEXTO_ESTADO[pedido.estado] ?? pedido.estado}</td>
            <td>
              <Boton variante="filtro" onClick={() => props.onVer(pedido.id)}>Ver comprobante</Boton>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

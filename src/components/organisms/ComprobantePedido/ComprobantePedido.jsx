import Card from 'react-bootstrap/Card'
import { ResumenCompra } from '../ResumenCompra/ResumenCompra'
import { EstadoPedido } from '../../molecules/EstadoPedido/EstadoPedido'

function formatoFecha(valor) {
  return new Date(valor).toLocaleString('es-CL')
}

// Comprobante de un pedido: cliente, entrega, seguimiento, productos, total y estado.
export function ComprobantePedido(props) {
  const entrega = props.pedido.entrega === 'despacho'
    ? `Despacho a ${props.pedido.direccion}, ${props.pedido.comuna}`
    : 'Retiro en tienda'

  return (
    <Card>
      <Card.Body className="d-flex flex-column gap-3">
        <div className="d-flex flex-wrap justify-content-between gap-2">
          <h2 className="h4 mb-0">Comprobante N° {props.pedido.id}</h2>
          <span>Fecha: {props.pedido.fecha}</span>
        </div>
        <div>
          <p className="mb-1">
            <strong>Cliente:</strong> {props.pedido.nombre} {props.pedido.apellidos} ({props.pedido.correo})
          </p>
          <p className="mb-0">
            <strong>Entrega:</strong> {entrega}
          </p>
          {props.pedido.codigoSeguimiento && (
            <p className="mb-0 mt-1">
              <strong>Código de seguimiento:</strong> {props.pedido.codigoSeguimiento}
            </p>
          )}
          {props.pedido.fechaDespacho && (
            <p className="mb-0 mt-1">
              <strong>Despachado:</strong> {formatoFecha(props.pedido.fechaDespacho)}
            </p>
          )}
          {props.pedido.fechaEntrega && (
            <p className="mb-0 mt-1">
              <strong>Entregado:</strong> {formatoFecha(props.pedido.fechaEntrega)}
            </p>
          )}
        </div>
        <ResumenCompra items={props.pedido.items} total={props.pedido.total} />
        <EstadoPedido estado={props.pedido.estado} />
      </Card.Body>
    </Card>
  )
}

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ComprobantePedido } from './ComprobantePedido'

const pedido = {
  id: 1001, fecha: '20-10-2026', nombre: 'Ana', apellidos: 'Rojas', correo: 'ana@correo.cl',
  entrega: 'despacho', direccion: 'Av. Libertad 100', comuna: 'Viña del Mar',
  items: [{ id: 40, nombre: 'Púas', precio: 3990, cantidad: 2 }], total: 7980, estado: 'preparacion',
}

describe('ComprobantePedido', () => {
  it('muestra el número, el cliente, la entrega y los productos', () => {
    render(<ComprobantePedido pedido={pedido} />)

    expect(screen.getByRole('heading', { name: 'Comprobante N° 1001' })).toBeInTheDocument()
    expect(screen.getByText(/Ana Rojas \(ana@correo\.cl\)/)).toBeInTheDocument()
    expect(screen.getByText(/Despacho a Av\. Libertad 100, Viña del Mar/)).toBeInTheDocument()
    expect(screen.getByText('Púas × 2')).toBeInTheDocument()
  })

  it('no muestra seguimiento mientras el pedido no se despacha', () => {
    render(<ComprobantePedido pedido={pedido} />)

    expect(screen.queryByText(/Código de seguimiento/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Despachado:/)).not.toBeInTheDocument()
  })

  it('muestra el código de seguimiento y las fechas de despacho y entrega', () => {
    render(
      <ComprobantePedido
        pedido={{
          ...pedido,
          estado: 'entregado',
          codigoSeguimiento: 'CHX-123456',
          fechaDespacho: '2026-12-08T10:00:00',
          fechaEntrega: '2026-12-09T15:30:00',
        }}
      />
    )

    expect(screen.getByText('CHX-123456')).toBeInTheDocument()
    expect(screen.getByText('Despachado:')).toBeInTheDocument()
    expect(screen.getByText('Entregado:')).toBeInTheDocument()
  })
})

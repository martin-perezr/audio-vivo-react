import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TarjetaProducto } from './TarjetaProducto'

const producto = { id: 4, nombre: 'Guitarra Electroacústica', marca: 'Yamaha', modelo: 'FX', precio: 349990, stock: 0, imagen: '' }

describe('TarjetaProducto', () => {
  it('deshabilita Agregar al carrito sin stock y avisa al ver el detalle', async () => {
    const onVer = vi.fn()
    render(<TarjetaProducto producto={producto} onAgregar={() => {}} onVer={onVer} />)

    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Ver detalle' }))
    expect(onVer).toHaveBeenCalledWith(4)
  })

  it('muestra el descuento y el precio anterior cuando está en oferta', () => {
    const oferta = { ...producto, stock: 3, precio: 79990, precioAnterior: 99990 }
    render(<TarjetaProducto producto={oferta} onAgregar={() => {}} onVer={() => {}} />)

    expect(screen.getByText('-20%')).toBeInTheDocument()
    expect(screen.getByText('Antes $99.990')).toBeInTheDocument()
  })

  it('no muestra descuento si no hay precio anterior', () => {
    render(<TarjetaProducto producto={producto} onAgregar={() => {}} onVer={() => {}} />)

    expect(screen.queryByText(/Antes/)).not.toBeInTheDocument()
  })
})

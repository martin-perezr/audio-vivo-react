import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MapaTienda } from './MapaTienda'
const puntos = [
  { id: 'a', nombre: 'Tienda', direccion: 'Calle 1', horario: '10 a 19', lat: -33.02, lng:
-71.55 },
  { id: 'b', nombre: 'Punto dos', direccion: 'Calle 2', horario: '9 a 18', lat: -33.05, lng:
-71.6 },
]
describe('MapaTienda', () => {
  it('muestra el mapa del primer punto y el enlace para llegar', () => {
    render(<MapaTienda puntos={puntos} />)
    expect(screen.getByTitle('Mapa: Tienda')).toHaveAttribute('src',
expect.stringContaining('-33.02,-71.55'))
    expect(screen.getByRole('link', { name: 'Cómo llegar' }))
      .toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=-33.02,-71.55')
  })
  it('cambia el mapa al elegir otro punto de retiro', async () => {
    render(<MapaTienda puntos={puntos} />)
    await userEvent.click(screen.getByText('Punto dos'))
    expect(screen.getByTitle('Mapa: Punto dos')).toHaveAttribute('src',
expect.stringContaining('-33.05,-71.6'))
  })
  it('usa la tienda de Viña del Mar si no recibe puntos', () => {
    render(<MapaTienda />)
    expect(screen.getByText('Tienda Sonido Vivo')).toBeInTheDocument()
  })
})

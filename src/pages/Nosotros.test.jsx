import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Nosotros from './Nosotros'
vi.mock('../components/templates/PlantillaPublica/PlantillaPublica', () => ({
  PlantillaPublica: ({ children }) => <div>{children}</div>,
}))
describe('Nosotros', () => {
  it('presenta la tienda y muestra el mapa con cómo llegar', () => {
    render(<MemoryRouter><Nosotros /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Nosotros' })).toBeInTheDocument()
    expect(screen.getByTitle('Mapa: Tienda Sonido Vivo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeInTheDocument()
  })
})

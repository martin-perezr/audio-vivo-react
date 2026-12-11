import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'
import { CarritoProvider } from './context/CarritoContext'

describe('App', () => {
  it('muestra la página no encontrada en una dirección que no existe', () => {
    window.history.pushState({}, '', '/loquesea')
    render(
        <CarritoProvider>
          <App />
        </CarritoProvider>
    )

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })
})

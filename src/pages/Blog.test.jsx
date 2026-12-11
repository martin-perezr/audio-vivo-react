import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Blog from './Blog'
import EntradaBlog from './EntradaBlog'
vi.mock('../components/templates/PlantillaPublica/PlantillaPublica', () => ({
  PlantillaPublica: ({ children }) => <div>{children}</div>,
}))
function renderizar(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<EntradaBlog />} />
      </Routes>
    </MemoryRouter>
  )
}
describe('Blog', () => {
  it('lista las dos entradas y abre el detalle', async () => {
    renderizar('/blog')
    expect(screen.getAllByRole('button', { name: 'Leer más' })).toHaveLength(2)
    await userEvent.click(screen.getAllByRole('button', { name: 'Leer más' })[0])
    expect(screen.getByRole('heading', { level: 1, name: 'Cómo elegir tu primera guitarra' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver al blog' })).toBeInTheDocument()
  })
  it('muestra página no encontrada si la entrada no existe', () => {
    renderizar('/blog/no-existe')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })
})

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom'
import AdminComprobante from './AdminComprobante'
function DestinoGestion() {
  const { id } = useParams()
  return <p>Gestión del pedido {id}</p>
}
describe('AdminComprobante', () => {
  it('redirige al comprobante real del panel de gestión', () => {
    render(
      <MemoryRouter initialEntries={['/admin/pedidos/1001']}>
        <Routes>
          <Route path="/admin/pedidos/:id" element={<AdminComprobante />} />
          <Route path="/gestion/pedidos/:id" element={<DestinoGestion />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText('Gestión del pedido 1001')).toBeInTheDocument()
  })
})

import Container from 'react-bootstrap/Container'
import BarraBootstrap from 'react-bootstrap/Navbar'
import Nav from 'react-bootstrap/Nav'
import { useNavigate } from 'react-router-dom'
import { obtenerSesion } from '../../../services/usuarioService'

// Plantilla del panel interno: el ADMIN ve todo el menú; el VENDEDOR solo pedidos y stock.
export function PlantillaAdmin(props) {
  const navigate = useNavigate()
  const esAdmin = obtenerSesion()?.rol === 'admin'
  const inicio = esAdmin ? '/admin' : '/gestion/pedidos'

  // Enlaces reales (<a href>) que navegan sin recargar la página.
  function ir(ruta) {
    return (e) => {
      e.preventDefault()
      navigate(ruta)
    }
  }

  return (
    <>
      <BarraBootstrap expand="lg" variant="dark" bg="dark">
        <Container>
          <BarraBootstrap.Brand href={inicio} onClick={ir(inicio)}>
            Sonido Vivo · {esAdmin ? 'Administración' : 'Gestión'}
          </BarraBootstrap.Brand>
          <BarraBootstrap.Toggle aria-controls="menu-admin" />
          <BarraBootstrap.Collapse id="menu-admin">
            <Nav className="ms-auto">
              {esAdmin && (
                <>
                  <Nav.Link href="/admin" onClick={ir('/admin')}>Resumen</Nav.Link>
                  <Nav.Link href="/admin/productos" onClick={ir('/admin/productos')}>Productos</Nav.Link>
                </>
              )}
              <Nav.Link href="/gestion/pedidos" onClick={ir('/gestion/pedidos')}>Pedidos</Nav.Link>
              <Nav.Link href="/gestion/stock" onClick={ir('/gestion/stock')}>Stock</Nav.Link>
              {esAdmin && (
                <>
                  <Nav.Link href="/admin/historial" onClick={ir('/admin/historial')}>Historial</Nav.Link>
                  <Nav.Link href="/admin/criticos" onClick={ir('/admin/criticos')}>Stock crítico</Nav.Link>
                  <Nav.Link href="/admin/usuarios" onClick={ir('/admin/usuarios')}>Usuarios</Nav.Link>
                  <Nav.Link href="/admin/categorias" onClick={ir('/admin/categorias')}>Categorías</Nav.Link>
                  <Nav.Link href="/admin/reportes" onClick={ir('/admin/reportes')}>Reportes</Nav.Link>
                </>
              )}
              <Nav.Link href="/" onClick={ir('/')}>Ver tienda</Nav.Link>
            </Nav>
          </BarraBootstrap.Collapse>
        </Container>
      </BarraBootstrap>
      <Container as="main" className="flex-grow-1 my-4">
        {props.children}
      </Container>
    </>
  )
}
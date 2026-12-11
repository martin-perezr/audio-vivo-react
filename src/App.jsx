import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Inicio from './pages/Inicio'
import Catalogo from './pages/Catalogo'
import NoEncontrada from './pages/NoEncontrada'
import InicioSesion from './pages/InicioSesion'
import Registro from './pages/Registro'
import Contacto from './pages/Contacto'
import DetalleProducto from './pages/DetalleProducto'
import Carrito from './pages/Carrito'
import Checkout from './pages/Checkout'
import ResultadoCompra from './pages/ResultadoCompra'
import MisPedidos from './pages/MisPedidos'
import ComprobanteCliente from './pages/ComprobanteCliente'
import Perfil from './pages/Perfil'
import Ofertas from './pages/Ofertas'
import Nosotros from './pages/Nosotros'
import Blog from './pages/Blog'
import EntradaBlog from './pages/EntradaBlog'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProductos from './pages/admin/AdminProductos'
import AdminComprobante from './pages/admin/AdminComprobante'
import AdminHistorial from './pages/admin/AdminHistorial'
import AdminCriticos from './pages/admin/AdminCriticos'
import AdminUsuarios from './pages/admin/AdminUsuarios'
import AdminReportes from './pages/admin/AdminReportes'
import { RutaProtegida } from './routes/RutaProtegida'
import AdminCategorias from './pages/admin/AdminCategorias'
import GestionPedidos from './pages/gestion/GestionPedidos'
import GestionPedido from './pages/gestion/GestionPedido'
import GestionStock from './pages/gestion/GestionStock'

// App conecta cada dirección (URL) con su página.
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/categoria/:slug" element={<Catalogo />} />
        <Route path="/login" element={<InicioSesion />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<EntradaBlog />} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />

        <Route element={<RutaProtegida />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/compra-exitosa" element={<ResultadoCompra exito />} />
          <Route path="/compra-fallida" element={<ResultadoCompra exito={false} />} />
          <Route path="/mis-pedidos" element={<MisPedidos />} />
          <Route path="/mis-pedidos/:id" element={<ComprobanteCliente />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route element={<RutaProtegida rol="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/pedidos/:id" element={<AdminComprobante />} />
          <Route path="/admin/historial" element={<AdminHistorial />} />
          <Route path="/admin/criticos" element={<AdminCriticos />} />
          <Route path="/admin/usuarios" element={<AdminUsuarios />} />
          <Route path="/admin/categorias" element={<AdminCategorias />} />
          <Route path="/admin/reportes" element={<AdminReportes />} />
        </Route>

        <Route element={<RutaProtegida roles={['admin', 'vendedor']} />}>
          <Route path="/gestion/pedidos" element={<GestionPedidos />} />
          <Route path="/gestion/pedidos/:id" element={<GestionPedido />} />
          <Route path="/gestion/stock" element={<GestionStock />} />
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Routes>
    </BrowserRouter>
  )
}
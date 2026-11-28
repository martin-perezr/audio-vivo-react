import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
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

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProductos from './pages/admin/AdminProductos'
import AdminComprobante from './pages/admin/AdminComprobante'
import AdminHistorial from './pages/admin/AdminHistorial'
import AdminCriticos from './pages/admin/AdminCriticos'
import { useEffect, useState } from 'react'
import { revalidarSesion } from './services/usuarioService'
import AdminUsuarios from './pages/admin/AdminUsuarios'

function RutaAdmin() {
  const [sesion, setSesion] = useState(undefined)

  useEffect(() => {
    let vigente = true
    revalidarSesion().then((resultado) => {
      if (vigente) setSesion(resultado)
    })
    return () => { vigente = false }
  }, [])

  if (sesion === undefined) return <p role="status" className="p-4">Verificando sesión…</p>
  if (!sesion) return <Navigate to="/login" replace />
  if (sesion.rol !== 'admin') return <Navigate to="/" replace />

  return <Outlet />
}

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
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/compra-exitosa" element={<ResultadoCompra exito />} />
        <Route path="/compra-fallida" element={<ResultadoCompra exito={false} />} />
        <Route path="/mis-pedidos" element={<MisPedidos />} />

        <Route element={<RutaAdmin />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/pedidos/:id" element={<AdminComprobante />} />
          <Route path="/admin/historial" element={<AdminHistorial />} />
          <Route path="/admin/criticos" element={<AdminCriticos />} />
          <Route path="/admin/usuarios" element={<AdminUsuarios />} />
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Routes>
    </BrowserRouter>
  )
}
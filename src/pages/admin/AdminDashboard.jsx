import Alert from 'react-bootstrap/Alert'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import { useNavigate } from 'react-router-dom'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TarjetaResumen } from '../../components/molecules/TarjetaResumen/TarjetaResumen'
import { useDatosAdmin } from '../../hooks/useDatosAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { listarCriticos, listarProductosAdmin } from '../../services/productoService'
import { obtenerReporteVentas } from '../../services/reporteService'
import { formatoPrecio } from '../../utils/formatoPrecio'
import { STOCK_CRITICO } from '../../utils/stock'

async function pedirResumen(token) {
  const [productos, criticos, ventas] = await Promise.all([
    listarProductosAdmin(token),
    listarCriticos(token, STOCK_CRITICO),
    obtenerReporteVentas(token),
  ])
  const fallida = [productos, criticos, ventas].find((r) => r.status !== 200)
  if (fallida) return fallida
  return {
    status: 200,
    data: {
      activos: productos.data.filter((p) => p.activo).length,
      unidades: productos.data.filter((p) => p.activo).reduce((total, p) => total + p.stock, 0),
      criticos: criticos.data.length,
      ventas: ventas.data,
    },
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  useTituloPagina('Admin: resumen')
  const { datos, cargando, error } = useDatosAdmin(pedirResumen, 'No se pudo cargar el resumen.')

  return (
    <PlantillaAdmin>
      <h1 className="h2 mb-4">Resumen</h1>
      {cargando && <p role="status">Cargando resumen...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {datos && (
        <Row className="g-4">
          <Col xs={12} sm={6} lg={3}>
            <TarjetaResumen titulo="Productos activos" valor={datos.activos}
              textoBoton="Administrar" onVer={() => navigate('/admin/productos')} />
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <TarjetaResumen titulo="Con stock crítico" valor={datos.criticos}
              textoBoton="Ver críticos" onVer={() => navigate('/admin/criticos')} />
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <TarjetaResumen titulo="Ventas últimos 30 días" valor={formatoPrecio(datos.ventas.totalVendido)}
              textoBoton="Ver reportes" onVer={() => navigate('/admin/reportes')} />
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <TarjetaResumen titulo="Pedidos últimos 30 días" valor={datos.ventas.cantidadPedidos}
              textoBoton="Ver pedidos" onVer={() => navigate('/gestion/pedidos')} />
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <TarjetaResumen titulo="Unidades en bodega" valor={datos.unidades} />
          </Col>
        </Row>
      )}
    </PlantillaAdmin>
  )
} 
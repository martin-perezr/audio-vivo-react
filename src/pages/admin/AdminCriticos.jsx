import Alert from 'react-bootstrap/Alert'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaProductos } from '../../components/organisms/TablaProductos/TablaProductos'
import { useDatosAdmin } from '../../hooks/useDatosAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { listarCriticos } from '../../services/productoService'
import { STOCK_CRITICO } from '../../utils/stock'

function pedirCriticos(token) {
  return listarCriticos(token, STOCK_CRITICO)
}

export default function AdminCriticos() {
  useTituloPagina('Admin: stock crítico')
  const { datos, cargando, error } = useDatosAdmin(pedirCriticos, 'No se pudieron cargar los productos críticos.')
  const criticos = datos ?? []
  const agotados = criticos.filter((p) => p.stock === 0).length

  return (
    <PlantillaAdmin>
      <h1 className="h2">Stock crítico</h1>
      <p>Productos activos con {STOCK_CRITICO} unidades o menos, calculados desde la base de datos.</p>

      {cargando && <p role="status">Cargando productos críticos...</p>}
      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && (criticos.length === 0 ? (
        <p className="fw-bold">No hay productos con stock crítico.</p>
      ) : (
        <>
          {agotados > 0 && (
            <Alert variant="warning">
              {agotados === 1 ? 'Hay 1 producto agotado.' : `Hay ${agotados} productos agotados.`}
            </Alert>
          )}
          <TablaProductos productos={criticos} />
        </>
      ))}
    </PlantillaAdmin>
  )
}
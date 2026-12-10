import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaProductos } from '../../components/organisms/TablaProductos/TablaProductos'
import Alert from 'react-bootstrap/Alert'
import { Boton } from '../../components/atoms/Boton/Boton'
import { useProductosAdmin } from '../../hooks/useProductosAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { esStockCritico, STOCK_CRITICO } from '../../utils/stock'

// Página: productos con poco stock. Ruta: /admin/criticos
export default function AdminCriticos() {
  const { productos, cargando, error, recargar } = useProductosAdmin()
  useTituloPagina('Admin: stock crítico')

  // Los críticos, del que tiene menos stock al que tiene más.
  const criticos = productos.filter((producto) => producto.activo !== false && esStockCritico(producto)).sort((a, b) => a.stock - b.stock)

  return (
    <PlantillaAdmin>
      <h1 className="h2">Stock crítico</h1>
      <p>Productos con {STOCK_CRITICO} unidades o menos.</p>
      <Boton variante="filtro" deshabilitado={cargando} onClick={recargar}>Actualizar inventario</Boton>
      {cargando && <p role="status">Cargando inventario...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && (criticos.length === 0 ? (
        <p className="fw-bold">No hay productos con stock crítico.</p>
      ) : (
        <TablaProductos productos={criticos} />
      ))}
    </PlantillaAdmin>
  )
}

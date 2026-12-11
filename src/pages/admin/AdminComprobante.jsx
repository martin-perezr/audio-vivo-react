import { Navigate, useParams } from 'react-router-dom'
export default function AdminComprobante() {
  const { id } = useParams()
  return <Navigate to={`/gestion/pedidos/${id}`} replace />
}

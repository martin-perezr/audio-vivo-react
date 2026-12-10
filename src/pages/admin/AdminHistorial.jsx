import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TablaHistorial } from '../../components/organisms/TablaHistorial/TablaHistorial'
import { Selector } from '../../components/atoms/Selector/Selector'
import { Boton } from '../../components/atoms/Boton/Boton'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { listarPedidosGestion } from '../../services/gestionService'
import { mensajeDeError } from '../../services/authApi'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import { clientesConPedidos, resumenCliente } from '../../utils/historial'
import { formatoPrecio } from '../../utils/formatoPrecio'

export default function AdminHistorial() {
  const navigate = useNavigate()
  const token = obtenerSesion()?.token
  const [lista, setLista] = useState([])
  const [correo, setCorreo] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useTituloPagina('Admin: historial')

  useEffect(() => {
    let vigente = true
    setCargando(true)
    setError('')
    listarPedidosGestion(token)
      .then((respuesta) => {
        if (!vigente) return
        if (respuesta.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        if (respuesta.status !== 200 || !Array.isArray(respuesta.data)) {
          throw new Error(mensajeDeError(respuesta, respuesta.status === 403
            ? 'Tu cuenta no tiene permiso para consultar el historial.'
            : 'No se pudo cargar el historial.'))
        }
        setLista(respuesta.data)
      })
      .catch((fallo) => {
        if (vigente) setError(fallo.message || 'No se pudo cargar el historial.')
      })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [token, navigate, revision])

  const clientes = clientesConPedidos(lista)
  const elegido = clientes.some((cliente) => cliente.correo === correo) ? correo : clientes[0]?.correo ?? ''
  const pedidos = lista.filter((pedido) => pedido.correo === elegido)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha) || b.id - a.id)
  const resumen = resumenCliente(pedidos)
  const opciones = clientes.map((cliente) => ({
    valor: cliente.correo, texto: cliente.nombre + ' (' + cliente.correo + ')',
  }))

  return (
    <PlantillaAdmin>
      <h1 className="h2 mb-3">Historial por cliente</h1>
      <Boton variante="filtro" deshabilitado={cargando} onClick={() => setRevision((valor) => valor + 1)}>
        Actualizar historial
      </Boton>
      {cargando && <p role="status">Cargando historial...</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && (clientes.length === 0 ? (
        <p>Todavía no hay pedidos.</p>
      ) : (
        <>
          <div className="mb-3">
            <label htmlFor="cliente" className="form-label fw-bold d-block">Cliente</label>
            <Selector id="cliente" valor={elegido} opciones={opciones} onChange={setCorreo} />
          </div>
          <p>{resumen.cantidad} {resumen.cantidad === 1 ? 'pedido' : 'pedidos'} · Total comprado: {formatoPrecio(resumen.total)}</p>
          <TablaHistorial pedidos={pedidos.map((pedido) => ({
            ...pedido, fecha: new Date(pedido.fecha).toLocaleString('es-CL'),
          }))} onVer={(id) => navigate('/admin/pedidos/' + id)} />
        </>
      ))}
    </PlantillaAdmin>
  )
}

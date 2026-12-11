import { useCallback, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Table from 'react-bootstrap/Table'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { TarjetaResumen } from '../../components/molecules/TarjetaResumen/TarjetaResumen'
import { Boton } from '../../components/atoms/Boton/Boton'
import { useDatosAdmin } from '../../hooks/useDatosAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { obtenerReporteVentas } from '../../services/reporteService'
import { TEXTO_ESTADO } from '../../utils/estadosPedido'
import { formatoFecha } from '../../utils/fecha'
import { formatoPrecio } from '../../utils/formatoPrecio'

export default function AdminReportes() {
  useTituloPagina('Admin: reportes')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [filtro, setFiltro] = useState({ desde: '', hasta: '' })
  const [errorFechas, setErrorFechas] = useState('')

  const pedir = useCallback(
    (token) => obtenerReporteVentas(token, filtro.desde, filtro.hasta),
    [filtro],
  )
  const { datos, cargando, error } = useDatosAdmin(pedir, 'No se pudo cargar el reporte.')

  function consultar(e) {
    e.preventDefault()
    if (desde && hasta && desde > hasta) {
      setErrorFechas('La fecha "desde" no puede ser posterior a "hasta".')
      return
    }
    setErrorFechas('')
    setFiltro({ desde, hasta })
  }

  return (
    <PlantillaAdmin>
      <h1 className="h2">Reportes de ventas</h1>
      <p>Calculados desde los pedidos guardados. Sin fechas muestra los últimos 30 días.</p>

      <Form onSubmit={consultar} className="mb-4" noValidate>
        <Row className="g-3 align-items-end">
          <Col xs={12} sm={5} md={4}>
            <Form.Label htmlFor="desde" className="fw-bold">Desde</Form.Label>
            <Form.Control id="desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Col>
          <Col xs={12} sm={5} md={4}>
            <Form.Label htmlFor="hasta" className="fw-bold">Hasta</Form.Label>
            <Form.Control id="hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Col>
          <Col xs={12} sm={2} md={4}>
            <Boton tipo="submit">Consultar</Boton>
          </Col>
        </Row>
      </Form>

      {errorFechas && <Alert variant="warning">{errorFechas}</Alert>}
      {cargando && <p role="status">Cargando reporte...</p>}
      {error && <Alert variant="danger">{error}</Alert>}

      {datos && (
        <>
          <p className="fw-bold">
            Período: {formatoFecha(datos.desde)} al {formatoFecha(datos.hasta)}
          </p>
          <Row className="g-4 mb-4">
            <Col xs={12} sm={6}>
              <TarjetaResumen titulo="Total vendido" valor={formatoPrecio(datos.totalVendido)} />
            </Col>
            <Col xs={12} sm={6}>
              <TarjetaResumen titulo="Pedidos" valor={datos.cantidadPedidos} />
            </Col>
          </Row>

          {datos.cantidadPedidos === 0 ? (
            <p className="fw-bold">No hay ventas en este período.</p>
          ) : (
            <Row className="g-4">
              <Col xs={12} lg={5}>
                <h2 className="h4">Por estado</h2>
                <Table striped bordered responsive>
                  <thead>
                    <tr><th>Estado</th><th>Pedidos</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {datos.porEstado.map((fila) => (
                      <tr key={fila.estado}>
                        <td>{TEXTO_ESTADO[fila.estado] ?? fila.estado}</td>
                        <td>{fila.pedidos}</td>
                        <td>{formatoPrecio(fila.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
              <Col xs={12} lg={7}>
                <h2 className="h4">Por día</h2>
                <Table striped bordered responsive>
                  <thead>
                    <tr><th>Día</th><th>Pedidos</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {datos.porDia.map((fila) => (
                      <tr key={fila.dia}>
                        <td>{formatoFecha(fila.dia)}</td>
                        <td>{fila.pedidos}</td>
                        <td>{formatoPrecio(fila.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
            </Row>
          )}
        </>
      )}
    </PlantillaAdmin>
  )
}
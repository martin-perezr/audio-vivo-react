import { useState } from 'react'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import { CampoFormulario } from '../../molecules/CampoFormulario/CampoFormulario'
import { Boton } from '../../atoms/Boton/Boton'
import { validarProducto } from '../../../utils/validacionesProducto'

const VACIO = {
  codigo: '', categoriaId: '', nombre: '', marca: '', modelo: '',
  precio: '', stock: '', descripcion: '', imagen: '', precioAnterior: '',
}

function datosIniciales(inicial, categorias) {
  const datos = { ...VACIO }
  Object.keys(VACIO).forEach((campo) => {
    if (inicial[campo] !== undefined && inicial[campo] !== null) datos[campo] = String(inicial[campo])
  })
  if (!datos.categoriaId && categorias.length > 0) datos.categoriaId = String(categorias[0].id)
  return datos
}

export function FormularioProducto(props) {
  const categorias = props.categorias ?? []
  const [datos, setDatos] = useState(() => datosIniciales(props.inicial, categorias))
  const [errores, setErrores] = useState({})

  function cambiar(campo) {
    return (valor) => setDatos({ ...datos, [campo]: valor })
  }

  function manejarEnvio(e) {
    e.preventDefault()
    const nuevosErrores = validarProducto(datos, props.productos, props.inicial.id ?? null)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length === 0) {
      props.onGuardar(datos)
    }
  }

  return (
    <Form onSubmit={manejarEnvio} noValidate>
      <Row>
        <Col md={4}>
          <CampoFormulario id="codigo" etiqueta="Código" valor={datos.codigo}
            onChange={cambiar('codigo')} error={errores.codigo} />
        </Col>
        <Col md={8} className="mb-3">
          <Form.Label htmlFor="categoria" className="fw-bold">Categoría</Form.Label>
          <Form.Select id="categoria" value={datos.categoriaId} isInvalid={Boolean(errores.categoriaId)}
            onChange={(e) => cambiar('categoriaId')(e.target.value)}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}{c.activo === false ? ' (inactiva)' : ''}</option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid">{errores.categoriaId}</Form.Control.Feedback>
        </Col>
        <Col md={6}>
          <CampoFormulario id="nombre" etiqueta="Nombre" valor={datos.nombre}
            onChange={cambiar('nombre')} error={errores.nombre} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="marca" etiqueta="Marca" valor={datos.marca}
            onChange={cambiar('marca')} error={errores.marca} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="modelo" etiqueta="Modelo (opcional)" valor={datos.modelo}
            onChange={cambiar('modelo')} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="precio" etiqueta="Precio (CLP)" tipo="number" valor={datos.precio}
            onChange={cambiar('precio')} error={errores.precio} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="precioAnterior" etiqueta="Precio anterior (oferta)" tipo="number"
            valor={datos.precioAnterior} onChange={cambiar('precioAnterior')} error={errores.precioAnterior} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="stock" etiqueta="Stock" tipo="number" valor={datos.stock}
            onChange={cambiar('stock')} error={errores.stock} />
        </Col>
        <Col md={3}>
          <CampoFormulario id="imagen" etiqueta="Imagen (opcional)" valor={datos.imagen}
            onChange={cambiar('imagen')} placeholder="/img/logo.png" />
        </Col>
        <Col xs={12}>
          <CampoFormulario id="descripcion" etiqueta="Descripción" valor={datos.descripcion}
            onChange={cambiar('descripcion')} error={errores.descripcion} />
        </Col>
      </Row>
      <div className="d-flex gap-2">
        <Boton tipo="submit" deshabilitado={props.ocupado}>Guardar</Boton>
        <Boton variante="filtro" onClick={props.onCancelar}>Cancelar</Boton>
      </div>
    </Form>
  )
}
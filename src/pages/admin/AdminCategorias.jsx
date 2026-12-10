import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'
import { PlantillaAdmin } from '../../components/templates/PlantillaAdmin/PlantillaAdmin'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { mensajeDeError } from '../../services/authApi'
import { cerrarSesion, obtenerSesion } from '../../services/usuarioService'
import {activarCategoria,crearCategoria,desactivarCategoria,editarCategoria,listarCategoriasAdmin,
} from '../../services/categoriaService'

const CATEGORIA_VACIA = {
    nombre: '',
    descripcion: '',
    imagen: '',
}

export default function AdminCategorias() {
    const navigate = useNavigate()
    const token = obtenerSesion()?.token
    const [categorias, setCategorias] = useState([])
    const [edicion, setEdicion] = useState(null)
    const [error, setError] = useState('')
    const [ocupado, setOcupado] = useState(true)

    useTituloPagina('Admin: categorías')

    const comprobarRespuesta = useCallback((respuesta, esperado) => {
        if (respuesta.status === esperado) return true

        if (respuesta.status === 401) {
        cerrarSesion()
        navigate('/login', { replace: true })
        return false
    }

    if (respuesta.status === 403) {
        throw new Error('No tienes permiso para esta operación.')
    }

    throw new Error(mensajeDeError(respuesta, 'No se pudo completar la operación.'))
    }, [navigate])

    const cargarCategorias = useCallback(async () => {
    const respuesta = await listarCategoriasAdmin(token)

    if (comprobarRespuesta(respuesta, 200)) {
      setCategorias(respuesta.data)
    }
    }, [comprobarRespuesta, token])

    useEffect(() => {cargarCategorias()
      .catch((fallo) => setError(fallo.message))
      .finally(() => setOcupado(false))
    }, [cargarCategorias])

    async function ejecutar(accion) {
    setError('')
    setOcupado(true)

    try {
        if (await accion()) {
            await cargarCategorias()
        }
        } catch (fallo) {
            setError(fallo.message)
        } finally {
            setOcupado(false)
        }
    }
    
    function guardar(evento) {
        evento.preventDefault()

        const datos = {
        nombre: edicion.nombre.trim(),
        descripcion: edicion.descripcion.trim(),
        imagen: edicion.imagen.trim(),
    }

    ejecutar(async () => {
        const respuesta = edicion.id
        ? await editarCategoria(edicion.id, datos, token)
        : await crearCategoria(datos, token)

        const esperado = edicion.id ? 204 : 201
        if (comprobarRespuesta(respuesta, esperado)) {
            setEdicion(null)
            return true
        }

        return false})
    }

    function cambiarEstado(categoria) {
        ejecutar(async () => {
        const respuesta = categoria.activo
        ? await desactivarCategoria(categoria.id, token)
        : await activarCategoria(categoria.id, token)

        return comprobarRespuesta(respuesta, 204)})
    }

    return (
        <PlantillaAdmin>
        <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">Categorías</h1>
        <Button
            disabled={ocupado || edicion !== null}
            onClick={() => setEdicion({ ...CATEGORIA_VACIA })}
        >
            Nueva categoría
            </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {ocupado && <p role="status">Cargando categorías…</p>}

        {edicion && (
        <Card className="mb-4">
            <Card.Body>
            <h2 className="h4">
                {edicion.id ? 'Editar categoría' : 'Nueva categoría'}
            </h2>

            <Form onSubmit={guardar}>
                <Form.Group className="mb-3" controlId="categoria-nombre">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                    required
                    maxLength={80}
                    value={edicion.nombre}
                    onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="categoria-descripcion">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                    maxLength={255}
                    value={edicion.descripcion}
                    onChange={(e) => setEdicion({ ...edicion, descripcion: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="categoria-imagen">
                <Form.Label>Ruta de imagen</Form.Label>
                <Form.Control
                    maxLength={255}
                    placeholder="/img/guitarraAcustica.jpg"
                    value={edicion.imagen}
                    onChange={(e) => setEdicion({ ...edicion, imagen: e.target.value })}
                />
                </Form.Group>

                <Button type="submit" disabled={ocupado}>
                    Guardar
                </Button>{' '}
                <Button
                    type="button"
                    variant="secondary"
                    disabled={ocupado}
                    onClick={() => setEdicion(null)}
                    >
                    Cancelar
                </Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      <Table striped bordered responsive>
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Slug</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {categorias.map((categoria) => (
                    <tr key={categoria.id}>
                        <td>{categoria.nombre}</td>
                    <td>{categoria.slug}</td>
                    <td>{categoria.activo ? 'Activa' : 'Inactiva'}</td>
                    <td>
                        <Button
                            size="sm"
                            className="me-2"
                            disabled={ocupado || edicion !== null}
                            onClick={() => setEdicion({
                                ...categoria,
                                descripcion: categoria.descripcion ?? '',
                                imagen: categoria.imagen ?? '',
                            })}
                            >
                            Editar
                        </Button>
                        <Button
                            size="sm"
                            variant={categoria.activo ? 'danger' : 'success'}
                            disabled={ocupado || edicion !== null}
                            onClick={() => cambiarEstado(categoria)}
                            >
                            {categoria.activo ? 'Desactivar' : 'Activar'}
                        </Button>
                    </td>
                </tr>
                ))}
                {!ocupado && categorias.length === 0 && (
                <tr>
                    <td colSpan="4">No hay categorías.</td>
                </tr>
                )}
            </tbody>
        </Table>
    </PlantillaAdmin>
  )
}
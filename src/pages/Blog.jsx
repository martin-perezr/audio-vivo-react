import { useNavigate } from 'react-router-dom'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { Boton } from '../components/atoms/Boton/Boton'
import { useTituloPagina } from '../hooks/useTituloPagina'
import entradas from '../data/blog.json'
import { formatoFecha } from '../utils/fecha'
export default function Blog() {
  const navigate = useNavigate()
  useTituloPagina('Blog')
  return (
    <PlantillaPublica>
      <h1 className="h2 text-center mb-4">Blog</h1>
      <Row className="g-4">
        {entradas.map((entrada) => (
          <Col key={entrada.slug} xs={12} md={6}>
            <Card className="h-100">
              <Card.Img variant="top" src={entrada.imagen} alt="" style={{ height: 220, objectFit: 'cover' }} />
              <Card.Body className="d-flex flex-column gap-2">
                <Card.Title as="h2" className="h5">{entrada.titulo}</Card.Title>
                <small className="text-muted">{formatoFecha(entrada.fecha)}</small>
                <Card.Text>{entrada.resumen}</Card.Text>
                <div className="mt-auto">
                  <Boton onClick={() => navigate(`/blog/${entrada.slug}`)}>Leer más</Boton>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </PlantillaPublica>
  )
}

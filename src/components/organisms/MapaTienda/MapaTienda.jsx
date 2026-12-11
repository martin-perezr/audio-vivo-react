import { useState } from 'react'
import ListGroup from 'react-bootstrap/ListGroup'
import { PUNTOS_RETIRO } from '../../../data/puntosRetiro'
import { urlComoLlegar, urlMapa } from '../../../utils/mapa'
export function MapaTienda(props) {
  const puntos = props.puntos ?? PUNTOS_RETIRO
  const [elegido, setElegido] = useState(puntos[0])
  return (
    <section aria-labelledby="titulo-mapa" className="my-4">
      <h2 id="titulo-mapa" className="h4 mb-3">Dónde estamos y puntos de retiro</h2>
      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="ratio ratio-16x9">
            <iframe
              title={`Mapa: ${elegido.nombre}`}
              src={urlMapa(elegido)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ border: 0 }}
            />
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <ListGroup>
            {puntos.map((punto) => (
              <ListGroup.Item
                key={punto.id}
                action
                active={punto.id === elegido.id}
                onClick={() => setElegido(punto)}
              >
                <strong className="d-block">{punto.nombre}</strong>
                <span className="d-block">{punto.direccion}</span>
                <small className="d-block">{punto.horario}</small>
              </ListGroup.Item>
            ))}
          </ListGroup>
          <a
            className="btn btn-primary mt-3 w-100"
            href={urlComoLlegar(elegido)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Cómo llegar
          </a>
        </div>
      </div>
    </section>
  )
}

import { useNavigate, useParams } from 'react-router-dom'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import { Boton } from '../components/atoms/Boton/Boton'
import { useTituloPagina } from '../hooks/useTituloPagina'
import entradas from '../data/blog.json'
import { formatoFecha } from '../utils/fecha'
import NoEncontrada from './NoEncontrada'
export default function EntradaBlog() {
  const navigate = useNavigate()
  const { slug } = useParams()
  const entrada = entradas.find((e) => e.slug === slug)
  useTituloPagina(entrada ? entrada.titulo : 'Blog')
  if (!entrada) return <NoEncontrada />
  return (
    <PlantillaPublica>
      <article className="mx-auto" style={{ maxWidth: 760 }}>
        <h1 className="h2 mb-2">{entrada.titulo}</h1>
        <p className="text-muted">{formatoFecha(entrada.fecha)}</p>
        <img className="img-fluid rounded mb-4" src={entrada.imagen} alt="" />
        {entrada.contenido.map((parrafo) => (
          <p key={parrafo}>{parrafo}</p>
        ))}
        <Boton variante="filtro" onClick={() => navigate('/blog')}>Volver al blog</Boton>
      </article>
    </PlantillaPublica>
  )
}

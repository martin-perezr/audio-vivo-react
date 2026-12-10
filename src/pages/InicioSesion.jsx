import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { PlantillaPublica } from '../components/templates/PlantillaPublica/PlantillaPublica'
import Login from '../components/molecules/Login'
import { iniciarSesion } from '../services/usuarioService'
import { useTituloPagina } from '../hooks/useTituloPagina'
import './InicioSesion.css'

export default function InicioSesion() {
    const navigate = useNavigate()
    const desde = useLocation().state?.desde
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)
    useTituloPagina('Iniciar sesión')

    async function ingresar({ correo, password }) {
        if (enviando) return
        setError('')
        setEnviando(true)
        try {
            const sesion = await iniciarSesion(correo, password)
            if (!sesion) {
                setError('Correo o contraseña incorrectos.')
                return
            }
            const inicio = sesion.rol === 'admin'
                ? '/admin'
                : sesion.rol === 'vendedor' ? '/gestion/pedidos' : '/'
            navigate(typeof desde === 'string' ? desde : inicio, { replace: true })
        } catch (error) {
            setError(error.message)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <PlantillaPublica>
            <section className="caja-login">
                <h1 className="h2 text-center mb-4">Iniciar Sesión</h1>
                {desde && <p className="text-center">Inicia sesión para continuar.</p>}
                <Login onEnviar={ingresar} error={error} enviando={enviando} />
                <p className="text-center mt-4 mb-0">
                    ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
                </p>
            </section>
        </PlantillaPublica>
    )
}

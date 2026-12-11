import { enviarAuth, solicitarApi } from './authApi'

const CLAVE_SESION = 'sesion'
let revalidacion = null
export async function registrarUsuario({ nombre, correo, password }) {
    const respuesta = await enviarAuth('register', {
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        password,
    })

    if (respuesta.status === 409) {
        return { ok: false, error: 'Ese correo ya está registrado.' }
    }
    if (respuesta.status < 200 || respuesta.status >= 300) {
        return { ok: false, error: 'No se pudo crear la cuenta.' }
    }
    return { ok: true, usuario: respuesta.data }
}

export async function iniciarSesion(correo, password) {
    const correoLimpio = correo.trim().toLowerCase()
    const respuesta = await enviarAuth('login', { correo: correoLimpio, password })
    if (respuesta.status === 401) return null
    if (respuesta.status < 200 || respuesta.status >= 300) {
        throw new Error('No se pudo iniciar sesión.')
    }

    const datos = respuesta.data
    if (!Number.isInteger(datos?.id) || datos.id <= 0 ||
        typeof datos.nombre !== 'string' || !datos.nombre.trim() ||
        typeof datos.rol !== 'string' || !datos.rol.trim() ||
        typeof datos.token !== 'string' || !datos.token.trim() ||
        !Number.isFinite(datos.expiraEnSegundos) || datos.expiraEnSegundos <= 0) {
        throw new Error('El servidor devolvió una sesión incompleta.')
    }

    const sesion = {
        id: datos.id,
        nombre: datos.nombre,
        correo: correoLimpio,
        rol: datos.rol.toLowerCase(),
        token: datos.token,
        venceEn: Date.now() + datos.expiraEnSegundos * 1000,
    }
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
    revalidacion = Promise.resolve(sesion)
    return sesion
}

export function obtenerSesion() {
    localStorage.removeItem('usuarios')
    localStorage.removeItem(CLAVE_SESION)

    let sesion
    try {
        sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION))
    } catch {
        cerrarSesion()
        return null
    }

    if (!sesion?.token || !Number.isFinite(sesion.venceEn) || sesion.venceEn <= Date.now()) {
        cerrarSesion()
        return null
    }
    return sesion
}

export function cerrarSesion() {
    revalidacion = null
    sessionStorage.removeItem(CLAVE_SESION)
}


export function revalidarSesion() {
    revalidacion ??= consultarSesion()
    return revalidacion
}

async function consultarSesion() {
    const sesion = obtenerSesion()
    if (!sesion) return null

    let respuesta
    try {
        respuesta = await solicitarApi('GET', '/auth/sesion', { token: sesion.token })
    } catch {
        return sesion
    }

    if (respuesta.status === 401 || respuesta.status === 403) {
        cerrarSesion()
        return null
    }
    const datos = respuesta.data
    if (respuesta.status !== 200 || typeof datos?.rol !== 'string' || typeof datos?.nombre !== 'string') {
        return sesion
    }

    const actualizada = { ...sesion, nombre: datos.nombre, correo: datos.correo, rol: datos.rol.toLowerCase() }
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(actualizada))
    return actualizada
}

export function listarUsuarios(token) {
    return solicitarApi('GET', '/usuarios', { token })
}

export function obtenerUsuario(id, token) {
    return solicitarApi('GET', '/usuarios/' + id, { token })
}

export function crearUsuario(datos, token) {
    return solicitarApi('POST', '/usuarios', { data: datos, token })
}

export function activarUsuario(id, token) {
    return solicitarApi('PUT', '/usuarios/' + id + '/activar', { token })
}

export function modificarUsuario(id, datos, token) {
    return solicitarApi('PUT', '/usuarios/' + id, { data: datos, token })
}

export function desactivarUsuario(id, token) {
    return solicitarApi('DELETE', '/usuarios/' + id, { token })
}

export function obtenerPerfil(token) {
    return solicitarApi('GET', '/perfil', { token })
}
export function modificarPerfil(datos, token) {
    return solicitarApi('PUT', '/perfil', { data: datos, token })
}
export function actualizarSesion(cambios) {
    const sesion = obtenerSesion()
    if (!sesion) return null
    const actualizada = { ...sesion, ...cambios }
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(actualizada))
    revalidacion = Promise.resolve(actualizada)
    return actualizada
}

export function cambiarRolUsuario(id, rol, token) {
    return solicitarApi('PUT', '/usuarios/' + id + '/rol', { data: { rol }, token })
}

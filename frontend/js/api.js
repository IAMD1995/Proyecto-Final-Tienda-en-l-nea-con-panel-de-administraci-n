const CLAVE_TOKEN = 'tienda_token'
const CLAVE_USUARIO = 'tienda_usuario'

// El frontend se sirve desde el mismo servidor Express, por eso las rutas son relativas
async function peticion(ruta, { metodo = 'GET', cuerpo, formulario = false } = {}) {
  const encabezados = {}
  const token = obtenerToken()

  if (token) {
    encabezados.Authorization = `Bearer ${token}`
  }

  let datosEnviados

  if (cuerpo instanceof FormData) {
    datosEnviados = cuerpo
  } else if (cuerpo !== undefined) {
    encabezados['Content-Type'] = 'application/json'
    datosEnviados = JSON.stringify(cuerpo)
  }

  const respuesta = await fetch(ruta, {
    method: metodo,
    headers: encabezados,
    body: datosEnviados
  })

  let datos = null

  try {
    datos = await respuesta.json()
  } catch (error) {
    datos = null
  }

  if (!respuesta.ok) {
    const error = new Error((datos && datos.mensaje) || 'Ocurrió un error inesperado')
    error.estado = respuesta.status
    throw error
  }

  return datos
}

function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_TOKEN, token)
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario))
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN)
}

function obtenerUsuario() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIO))
  } catch (error) {
    return null
  }
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN)
  localStorage.removeItem(CLAVE_USUARIO)
  window.location.href = 'index.html'
}

function esAdministrador() {
  const usuario = obtenerUsuario()
  return Boolean(usuario && usuario.rol === 'admin')
}

function formatearPrecio(valor) {
  return `$${Number(valor).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function formatearFecha(valor) {
  return new Date(valor).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function urlImagen(imagen) {
  if (!imagen) return ''
  return /^https?:\/\//i.test(imagen) ? imagen : `/${imagen}`
}

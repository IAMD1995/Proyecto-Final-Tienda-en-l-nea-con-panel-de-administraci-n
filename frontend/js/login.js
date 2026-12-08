// Inicio de sesión: validación, llamada a la API y redirección según rol

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-login')
  const error = document.getElementById('error-login')

  const aviso = sessionStorage.getItem('tienda_aviso')
  if (aviso) {
    mostrarAviso(aviso)
    sessionStorage.removeItem('tienda_aviso')
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    ocultarError(error)

    const email = document.getElementById('email').value.trim()
    const password = document.getElementById('password').value

    if (!email || !password) {
      mostrarError(error, 'El email y la contraseña son obligatorios')
      return
    }

    const boton = document.getElementById('btn-ingresar')
    boton.disabled = true
    boton.textContent = 'Validando...'

    try {
      const datos = await peticion('/auth/login', {
        metodo: 'POST',
        cuerpo: { email, password }
      })

      guardarSesion(datos.token, datos.usuario)

      const volver = new URLSearchParams(window.location.search).get('volver')
      const destino =
        volver && !volver.startsWith('http') ? volver : datos.usuario.rol === 'admin' ? 'admin.html' : 'index.html'

      sessionStorage.setItem('tienda_aviso', `Bienvenido, ${datos.usuario.nombre}`)
      window.location.href = destino
    } catch (err) {
      mostrarError(error, err.message)
      boton.disabled = false
      boton.textContent = 'Ingresar'
    }
  })
})

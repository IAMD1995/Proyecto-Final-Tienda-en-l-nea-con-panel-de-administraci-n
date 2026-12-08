// Registro de clientes: validación en el navegador y auto-inicio de sesión

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-registro')
  const error = document.getElementById('error-registro')

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    ocultarError(error)

    const nombre = document.getElementById('nombre').value.trim()
    const email = document.getElementById('email').value.trim()
    const password = document.getElementById('password').value
    const confirmar = document.getElementById('confirmar').value

    if (nombre.length < 2) {
      mostrarError(error, 'El nombre debe tener al menos 2 caracteres')
      return
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      mostrarError(error, 'El email no tiene un formato válido')
      return
    }

    if (password.length < 6) {
      mostrarError(error, 'La contraseña debe tener al menos 6 caracteres')
      return
    }

    if (password !== confirmar) {
      mostrarError(error, 'Las contraseñas no coinciden')
      return
    }

    const boton = document.getElementById('btn-registrar')
    boton.disabled = true
    boton.textContent = 'Creando cuenta...'

    try {
      await peticion('/auth/registro', {
        metodo: 'POST',
        cuerpo: { nombre, email, password }
      })

      const datos = await peticion('/auth/login', {
        metodo: 'POST',
        cuerpo: { email, password }
      })

      guardarSesion(datos.token, datos.usuario)
      sessionStorage.setItem('tienda_aviso', `Cuenta creada. ¡Bienvenido, ${datos.usuario.nombre}!`)
      window.location.href = 'index.html'
    } catch (err) {
      mostrarError(error, err.message)
      boton.disabled = false
      boton.textContent = 'Crear cuenta'
    }
  })
})

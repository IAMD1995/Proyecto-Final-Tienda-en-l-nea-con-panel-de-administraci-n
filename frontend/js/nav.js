// Encabezado con navegación según el rol y protección de páginas

function dibujarEncabezado() {
  const contenedor = document.getElementById('encabezado')
  if (!contenedor) return

  const usuario = obtenerUsuario()
  const cantidad = cantidadCarrito()

  const enlacesSesion = usuario
    ? `
      <span class="usuario-actual">Hola, <strong>${escaparHtml(usuario.nombre)}</strong></span>
      <button id="btn-salir" class="btn btn-secundario btn-pequeno" type="button">Cerrar sesión</button>
    `
    : `
      <a href="login.html">Iniciar sesión</a>
      <a class="btn btn-primario btn-pequeno" href="registro.html">Crear cuenta</a>
    `

  const enlacePedidos =
    usuario && usuario.rol === 'cliente'
      ? '<a href="pedidos.html">Mis pedidos</a>'
      : ''

  const enlaceAdmin = usuario && usuario.rol === 'admin'
    ? '<a href="admin.html">Panel de administración</a>'
    : ''

  contenedor.innerHTML = `
    <div class="contenedor barra">
      <a class="logo" href="index.html">
        <span class="logo-marca">T</span>
        <span>TecnoTienda</span>
      </a>
      <nav class="nav">
        <a href="index.html">Catálogo</a>
        ${enlacePedidos}
        ${enlaceAdmin}
        <a class="enlace-carrito" href="carrito.html">
          Carrito <span class="contador-carrito" id="contador-carrito">${cantidad}</span>
        </a>
        ${enlacesSesion}
      </nav>
    </div>
  `

  marcarEnlaceActivo()

  const botonSalir = document.getElementById('btn-salir')
  if (botonSalir) {
    botonSalir.addEventListener('click', cerrarSesion)
  }
}

function marcarEnlaceActivo() {
  const pagina = window.location.pathname.split('/').pop() || 'index.html'

  document.querySelectorAll('.nav a').forEach((enlace) => {
    const destino = enlace.getAttribute('href')
    if (destino === pagina) {
      enlace.classList.add('activo')
    }
  })
}

function actualizarContadorCarrito() {
  const contador = document.getElementById('contador-carrito')
  if (contador) {
    contador.textContent = cantidadCarrito()
  }
}

// Redirige al login si no hay sesión y al catálogo si el rol no está permitido
function protegerPagina(rolesPermitidos) {
  const usuario = obtenerUsuario()

  if (!usuario) {
    sessionStorage.setItem('tienda_aviso', 'Inicia sesión para continuar')
    const actual = window.location.pathname.split('/').pop() + window.location.search
    window.location.href = `login.html?volver=${encodeURIComponent(actual)}`
    return null
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    window.location.href = 'index.html'
    return null
  }

  return usuario
}

document.addEventListener('DOMContentLoaded', dibujarEncabezado)
window.addEventListener('carrito:cambiado', actualizarContadorCarrito)

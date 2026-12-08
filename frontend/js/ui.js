// Utilidades de interfaz compartidas por todas las pantallas

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function mostrarAviso(mensaje, tipo = 'exito') {
  let contenedor = document.getElementById('avisos')

  if (!contenedor) {
    contenedor = document.createElement('div')
    contenedor.id = 'avisos'
    document.body.appendChild(contenedor)
  }

  const aviso = document.createElement('div')
  aviso.className = `aviso aviso-${tipo}`
  aviso.textContent = mensaje
  contenedor.appendChild(aviso)

  setTimeout(() => aviso.remove(), 4000)
}

function etiquetaEstado(estado) {
  return `<span class="etiqueta-estado estado-${escaparHtml(estado)}">${escaparHtml(estado)}</span>`
}

function mostrarError(elemento, mensaje) {
  if (!elemento) return
  elemento.textContent = mensaje
  elemento.classList.remove('oculto')
}

function ocultarError(elemento) {
  if (!elemento) return
  elemento.textContent = ''
  elemento.classList.add('oculto')
}

function mostrarCargando(contenedor, mensaje = 'Cargando información...') {
  if (!contenedor) return
  contenedor.innerHTML = `<p class="vacio">${escaparHtml(mensaje)}</p>`
}

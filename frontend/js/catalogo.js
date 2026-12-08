// Catálogo: búsqueda por nombre y filtro por categoría contra la API

let productosCargados = []

document.addEventListener('DOMContentLoaded', () => {
  const buscador = document.getElementById('buscador')
  const filtro = document.getElementById('filtro-categoria')
  const lista = document.getElementById('lista-productos')

  if (!buscador || !filtro || !lista) return

  let temporizador = null

  buscador.addEventListener('input', () => {
    clearTimeout(temporizador)
    temporizador = setTimeout(cargarProductos, 300)
  })

  filtro.addEventListener('change', cargarProductos)

  lista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-id]')
    if (!boton) return

    const producto = productosCargados.find((elemento) => elemento._id === boton.dataset.id)
    if (!producto) return

    const resultado = agregarAlCarrito(producto, 1)
    mostrarAviso(resultado.mensaje, resultado.ok ? 'exito' : 'error')
  })

  cargarCategorias()
  cargarProductos()
})

async function cargarCategorias() {
  try {
    const productos = await peticion('/productos')
    const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort()
    const filtro = document.getElementById('filtro-categoria')

    filtro.innerHTML =
      '<option value="">Todas las categorías</option>' +
      categorias
        .map((categoria) => `<option value="${escaparHtml(categoria)}">${escaparHtml(categoria)}</option>`)
        .join('')
  } catch (error) {
    mostrarAviso(`No se pudieron cargar las categorías: ${error.message}`, 'error')
  }
}

async function cargarProductos() {
  const lista = document.getElementById('lista-productos')
  const resumen = document.getElementById('resumen-catalogo')
  const sinProductos = document.getElementById('sin-productos')
  const buscador = document.getElementById('buscador')
  const filtro = document.getElementById('filtro-categoria')

  const parametros = new URLSearchParams()
  const texto = buscador.value.trim()
  const categoria = filtro.value

  if (texto) parametros.set('buscar', texto)
  if (categoria) parametros.set('categoria', categoria)

  const ruta = parametros.toString() ? `/productos?${parametros}` : '/productos'

  try {
    const productos = await peticion(ruta)
    productosCargados = productos

    resumen.textContent =
      productos.length === 1 ? '1 producto encontrado' : `${productos.length} productos encontrados`

    if (productos.length === 0) {
      lista.innerHTML = ''
      sinProductos.classList.remove('oculto')
      return
    }

    sinProductos.classList.add('oculto')
    lista.innerHTML = productos.map(tarjetaHtml).join('')
  } catch (error) {
    lista.innerHTML = ''
    mostrarAviso(`No se pudo cargar el catálogo: ${error.message}`, 'error')
  }
}

function tarjetaHtml(producto) {
  const agotado = producto.stock === 0
  const detalle = `producto.html?id=${encodeURIComponent(producto._id)}`

  return `
    <article class="tarjeta-producto">
      <a class="tarjeta-imagen" href="${detalle}">
        <img src="${urlImagen(producto.imagen)}" alt="${escaparHtml(producto.nombre)}" loading="lazy">
      </a>
      <div class="tarjeta-cuerpo">
        <span class="categoria">${escaparHtml(producto.categoria)}</span>
        <h3><a href="${detalle}">${escaparHtml(producto.nombre)}</a></h3>
        <p class="precio">${formatearPrecio(producto.precio)}</p>
        <div class="tarjeta-pie">
          <span class="stock-texto${agotado ? ' agotado' : ''}">
            ${agotado ? 'Agotado' : `${producto.stock} disponibles`}
          </span>
          <button class="btn btn-primario btn-pequeno" type="button" data-id="${producto._id}" ${agotado ? 'disabled' : ''}>
            Agregar
          </button>
        </div>
      </div>
    </article>
  `
}

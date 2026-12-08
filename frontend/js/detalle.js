// Detalle del producto: foto, descripción, precio, stock y agregar al carrito

document.addEventListener('DOMContentLoaded', () => {
  const contenedor = document.getElementById('detalle')
  if (!contenedor) return

  const id = new URLSearchParams(window.location.search).get('id')

  if (!id) {
    window.location.href = 'index.html'
    return
  }

  cargarProducto(id, contenedor)
})

async function cargarProducto(id, contenedor) {
  mostrarCargando(contenedor, 'Cargando producto...')

  try {
    const producto = await peticion(`/productos/${id}`)
    dibujarProducto(producto, contenedor)
  } catch (error) {
    contenedor.innerHTML = `
      <div class="vacio">
        <h2>No pudimos mostrar este producto</h2>
        <p>${escaparHtml(error.message)}</p>
        <a class="btn btn-primario" href="index.html">Volver al catálogo</a>
      </div>
    `
  }
}

function dibujarProducto(producto, contenedor) {
  const agotado = producto.stock === 0

  contenedor.innerHTML = `
    <article class="detalle">
      <div class="detalle-imagen">
        <img src="${urlImagen(producto.imagen)}" alt="${escaparHtml(producto.nombre)}">
      </div>
      <div class="detalle-info">
        <span class="categoria">${escaparHtml(producto.categoria)}</span>
        <h1>${escaparHtml(producto.nombre)}</h1>
        <p class="detalle-descripcion">${escaparHtml(producto.descripcion)}</p>
        <p class="detalle-precio">${formatearPrecio(producto.precio)}</p>
        <p class="detalle-stock">
          ${agotado ? 'Sin stock disponible' : `Stock disponible: ${producto.stock} unidades`}
        </p>
        <div class="acciones-detalle">
          <div class="cantidad-control">
            <button type="button" id="btn-menos" aria-label="Quitar una unidad">−</button>
            <input type="number" id="cantidad" value="1" min="1" max="${producto.stock}" aria-label="Cantidad">
            <button type="button" id="btn-mas" aria-label="Agregar una unidad">+</button>
          </div>
          <button class="btn btn-primario" type="button" id="btn-agregar" ${agotado ? 'disabled' : ''}>
            ${agotado ? 'Producto agotado' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  `

  const cantidadInput = document.getElementById('cantidad')
  const botonAgregar = document.getElementById('btn-agregar')

  document.getElementById('btn-menos').addEventListener('click', () => {
    cantidadInput.value = Math.max(1, Number(cantidadInput.value) - 1)
  })

  document.getElementById('btn-mas').addEventListener('click', () => {
    cantidadInput.value = Math.min(producto.stock, Number(cantidadInput.value) + 1)
  })

  cantidadInput.addEventListener('change', () => {
    const valor = Math.min(Math.max(Number(cantidadInput.value) || 1, 1), producto.stock)
    cantidadInput.value = valor
  })

  botonAgregar.addEventListener('click', () => {
    const cantidad = Math.min(Math.max(Number(cantidadInput.value) || 1, 1), producto.stock)
    const resultado = agregarAlCarrito(producto, cantidad)
    mostrarAviso(resultado.mensaje, resultado.ok ? 'exito' : 'error')
  })
}

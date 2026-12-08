// Pantalla del carrito: cantidades editables, total y creación del pedido

document.addEventListener('DOMContentLoaded', () => {
  const lista = document.getElementById('lista-carrito')
  if (!lista) return

  dibujarCarrito()

  lista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]')
    if (!boton) return

    const id = boton.dataset.id
    const item = obtenerCarrito().find((elemento) => elemento.producto === id)
    if (!item) return

    if (boton.dataset.accion === 'quitar') {
      quitarDelCarrito(id)
    } else if (boton.dataset.accion === 'menos') {
      cambiarCantidad(id, item.cantidad - 1)
    } else if (boton.dataset.accion === 'mas') {
      cambiarCantidad(id, item.cantidad + 1)
    }

    dibujarCarrito()
  })

  lista.addEventListener('change', (evento) => {
    const entrada = evento.target.closest('input[data-id]')
    if (!entrada) return

    cambiarCantidad(entrada.dataset.id, entrada.value)
    dibujarCarrito()
  })

  document.getElementById('btn-pedido').addEventListener('click', realizarPedido)

  document.getElementById('btn-vaciar').addEventListener('click', () => {
    if (obtenerCarrito().length === 0) return
    vaciarCarrito()
    dibujarCarrito()
    mostrarAviso('Vaciaste el carrito')
  })
})

function dibujarCarrito() {
  const lista = document.getElementById('lista-carrito')
  const vista = document.getElementById('carrito-vista')
  const items = obtenerCarrito()

  document.getElementById('resumen-articulos').textContent = cantidadCarrito()
  document.getElementById('resumen-total').textContent = formatearPrecio(totalCarrito())

  if (items.length === 0) {
    vista.classList.remove('carrito-layout')
    lista.innerHTML = `
      <div class="vacio">
        <h2>Tu carrito está vacío</h2>
        <p>Agrega productos del catálogo para comenzar un pedido.</p>
        <a class="btn btn-primario" href="index.html">Ir al catálogo</a>
      </div>
    `
    document.querySelector('.resumen-compra').classList.add('oculto')
    return
  }

  vista.classList.add('carrito-layout')
  document.querySelector('.resumen-compra').classList.remove('oculto')

  lista.innerHTML = items
    .map(
      (item) => `
        <article class="item-carrito">
          <img src="${urlImagen(item.imagen)}" alt="${escaparHtml(item.nombre)}">
          <div class="item-datos">
            <h3>${escaparHtml(item.nombre)}</h3>
            <p>${formatearPrecio(item.precio)} · ${item.stock} disponibles</p>
          </div>
          <div class="item-acciones">
            <div class="cantidad-control">
              <button type="button" data-accion="menos" data-id="${item.producto}" aria-label="Quitar una unidad">−</button>
              <input type="number" value="${item.cantidad}" min="1" max="${item.stock}" data-id="${item.producto}" aria-label="Cantidad de ${escaparHtml(item.nombre)}">
              <button type="button" data-accion="mas" data-id="${item.producto}" aria-label="Agregar una unidad">+</button>
            </div>
            <span class="item-subtotal">${formatearPrecio(item.precio * item.cantidad)}</span>
            <button class="btn btn-peligro btn-pequeno" type="button" data-accion="quitar" data-id="${item.producto}">
              Quitar
            </button>
          </div>
        </article>
      `
    )
    .join('')
}

async function realizarPedido() {
  const items = obtenerCarrito()

  if (items.length === 0) {
    mostrarAviso('Tu carrito está vacío', 'error')
    return
  }

  if (!obtenerUsuario()) {
    sessionStorage.setItem('tienda_aviso', 'Inicia sesión para confirmar tu pedido')
    window.location.href = 'login.html?volver=carrito.html'
    return
  }

  const boton = document.getElementById('btn-pedido')
  boton.disabled = true
  boton.textContent = 'Enviando pedido...'

  try {
    await peticion('/pedidos', {
      metodo: 'POST',
      cuerpo: {
        items: items.map((item) => ({ producto: item.producto, cantidad: item.cantidad }))
      }
    })

    vaciarCarrito()
    sessionStorage.setItem('tienda_aviso', 'Tu pedido se registró correctamente')
    window.location.href = 'pedidos.html'
  } catch (error) {
    mostrarAviso(error.message, 'error')
    boton.disabled = false
    boton.textContent = 'Realizar pedido'
  }
}

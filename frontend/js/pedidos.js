// Historial de pedidos del cliente autenticado

document.addEventListener('DOMContentLoaded', async () => {
  const lista = document.getElementById('lista-pedidos')
  if (!lista) return

  const usuario = protegerPagina(['cliente'])
  if (!usuario) return

  const aviso = sessionStorage.getItem('tienda_aviso')
  if (aviso) {
    mostrarAviso(aviso)
    sessionStorage.removeItem('tienda_aviso')
  }

  mostrarCargando(lista, 'Cargando tus pedidos...')

  try {
    const pedidos = await peticion('/pedidos/mis-pedidos')
    if (pedidos.length === 0) {
      lista.innerHTML = ''
      document.getElementById('sin-pedidos').classList.remove('oculto')
      return
    }

    document.getElementById('sin-pedidos').classList.add('oculto')
    lista.innerHTML = pedidos.map(htmlPedido).join('')
  } catch (error) {
    lista.innerHTML = `
      <div class="vacio">
        <h2>No pudimos cargar tus pedidos</h2>
        <p>${escaparHtml(error.message)}</p>
      </div>
    `
  }
})

function htmlPedido(pedido) {
  const items = pedido.items
    .map(
      (item) => `
        <div class="pedido-item">
          <span>${item.cantidad} × ${escaparHtml(item.nombre)}</span>
          <span>${formatearPrecio(item.precio * item.cantidad)}</span>
        </div>
      `
    )
    .join('')

  return `
    <article class="pedido">
      <div class="pedido-cabecera">
        <div>
          <p><strong>Pedido #${pedido._id.slice(-6).toUpperCase()}</strong></p>
          <p>${formatearFecha(pedido.fecha)}</p>
        </div>
        <div>${etiquetaEstado(pedido.estado)}</div>
      </div>
      <div class="pedido-items">${items}</div>
      <div class="pedido-pie">
        <span>Total</span>
        <span>${formatearPrecio(pedido.total)}</span>
      </div>
    </article>
  `
}

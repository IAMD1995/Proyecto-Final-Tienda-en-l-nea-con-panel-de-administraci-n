// Carrito guardado en localStorage para que se conserve al recargar

const CLAVE_CARRITO = 'tienda_carrito'

function obtenerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO))
    return Array.isArray(guardado) ? guardado : []
  } catch (error) {
    return []
  }
}

function guardarCarrito(items) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items))
  window.dispatchEvent(new CustomEvent('carrito:cambiado'))
}

function agregarAlCarrito(producto, cantidad = 1) {
  const items = obtenerCarrito()
  const existente = items.find((item) => item.producto === producto._id)
  const yaEnCarrito = existente ? existente.cantidad : 0
  const disponible = producto.stock - yaEnCarrito

  if (disponible <= 0) {
    return { ok: false, mensaje: 'Ya tienes todas las unidades disponibles en el carrito' }
  }

  const agregar = Math.min(cantidad, disponible)

  if (existente) {
    existente.cantidad += agregar
    existente.stock = producto.stock
    existente.precio = producto.precio
  } else {
    items.push({
      producto: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad: agregar
    })
  }

  guardarCarrito(items)

  const mensaje =
    agregar < cantidad
      ? `Agregamos ${agregar} unidad(es): es todo el stock disponible`
      : `${producto.nombre} se agregó al carrito`

  return { ok: true, mensaje }
}

function cambiarCantidad(id, cantidad) {
  const items = obtenerCarrito()
  const item = items.find((elemento) => elemento.producto === id)

  if (!item) return

  const nuevaCantidad = Math.min(Math.max(Number(cantidad) || 1, 1), item.stock)
  item.cantidad = nuevaCantidad
  guardarCarrito(items)
}

function quitarDelCarrito(id) {
  guardarCarrito(obtenerCarrito().filter((item) => item.producto !== id))
}

function vaciarCarrito() {
  guardarCarrito([])
}

function totalCarrito() {
  return obtenerCarrito().reduce((total, item) => total + item.precio * item.cantidad, 0)
}

function cantidadCarrito() {
  return obtenerCarrito().reduce((total, item) => total + item.cantidad, 0)
}

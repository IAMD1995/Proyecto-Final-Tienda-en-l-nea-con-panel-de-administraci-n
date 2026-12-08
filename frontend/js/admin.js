// Panel de administración: CRUD de productos con foto y cambio de estado de pedidos

let productosAdmin = []

document.addEventListener('DOMContentLoaded', () => {
  const usuario = protegerPagina(['admin'])
  if (!usuario) return

  const aviso = sessionStorage.getItem('tienda_aviso')
  if (aviso) {
    mostrarAviso(aviso)
    sessionStorage.removeItem('tienda_aviso')
  }

  const form = document.getElementById('form-producto')
  const botonCancelar = document.getElementById('btn-cancelar-edicion')

  form.addEventListener('submit', guardarProducto)
  botonCancelar.addEventListener('click', limpiarFormulario)

  cargarTodo()
})

async function cargarTodo() {
  try {
    const [productos, pedidos] = await Promise.all([
      peticion('/productos'),
      peticion('/pedidos')
    ])

    productosAdmin = productos
    dibujarProductos(productos)
    dibujarPedidos(pedidos)
  } catch (error) {
    mostrarAviso(error.message, 'error')
  }
}

function dibujarProductos(productos) {
  const cuerpo = document.querySelector('#tabla-productos tbody')
  const sinProductos = document.getElementById('sin-productos-admin')

  if (productos.length === 0) {
    cuerpo.innerHTML = ''
    sinProductos.classList.remove('oculto')
    return
  }

  sinProductos.classList.add('oculto')
  cuerpo.innerHTML = productos
    .map(
      (producto) => `
        <tr>
          <td><img src="${urlImagen(producto.imagen)}" alt="${escaparHtml(producto.nombre)}"></td>
          <td>
            <strong>${escaparHtml(producto.nombre)}</strong><br>
            <span style="font-size:0.8rem;color:var(--texto-suave)">${escaparHtml(producto.descripcion)}</span>
          </td>
          <td>${escaparHtml(producto.categoria)}</td>
          <td>${formatearPrecio(producto.precio)}</td>
          <td>${producto.stock}</td>
          <td class="acciones-tabla">
            <button class="btn btn-secundario btn-pequeno" type="button" data-accion="editar" data-id="${producto._id}">Editar</button>
            <button class="btn btn-peligro btn-pequeno" type="button" data-accion="eliminar" data-id="${producto._id}">Eliminar</button>
          </td>
        </tr>
      `
    )
    .join('')

  cuerpo.querySelectorAll('button[data-accion]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const id = boton.dataset.id
      const producto = productosAdmin.find((elemento) => elemento._id === id)
      if (!producto) return

      if (boton.dataset.accion === 'editar') {
        cargarEnFormulario(producto)
      } else if (boton.dataset.accion === 'eliminar') {
        eliminarProducto(producto)
      }
    })
  })
}

function dibujarPedidos(pedidos) {
  const cuerpo = document.querySelector('#tabla-pedidos tbody')
  const sinPedidos = document.getElementById('sin-pedidos-admin')

  if (pedidos.length === 0) {
    cuerpo.innerHTML = ''
    sinPedidos.classList.remove('oculto')
    return
  }

  sinPedidos.classList.add('oculto')
  cuerpo.innerHTML = pedidos
    .map(
      (pedido) => `
        <tr>
          <td>
            <strong>#${pedido._id.slice(-6).toUpperCase()}</strong><br>
            <span style="font-size:0.8rem;color:var(--texto-suave)">${formatearFecha(pedido.fecha)}</span>
          </td>
          <td>${escaparHtml(pedido.usuario && pedido.usuario.nombre ? pedido.usuario.nombre : 'Cliente')}</td>
          <td class="celda-productos">${pedido.items.map((item) => `${item.cantidad}× ${escaparHtml(item.nombre)}`).join(', ')}</td>
          <td>${formatearPrecio(pedido.total)}</td>
          <td>
            <select data-id="${pedido._id}" class="selector-estado">
              <option value="pendiente" ${pedido.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="enviado" ${pedido.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
              <option value="entregado" ${pedido.estado === 'entregado' ? 'selected' : ''}>Entregado</option>
            </select>
          </td>
        </tr>
      `
    )
    .join('')

  cuerpo.querySelectorAll('.selector-estado').forEach((selector) => {
    selector.addEventListener('change', async () => {
      const id = selector.dataset.id
      const estado = selector.value
      try {
        await peticion(`/pedidos/${id}/estado`, {
          metodo: 'PUT',
          cuerpo: { estado }
        })
        mostrarAviso('Estado del pedido actualizado')
      } catch (error) {
        mostrarAviso(error.message, 'error')
        cargarTodo()
      }
    })
  })
}

function cargarEnFormulario(producto) {
  document.getElementById('producto-id').value = producto._id
  document.getElementById('nombre').value = producto.nombre
  document.getElementById('precio').value = producto.precio
  document.getElementById('categoria').value = producto.categoria
  document.getElementById('stock').value = producto.stock
  document.getElementById('descripcion').value = producto.descripcion

  document.getElementById('titulo-formulario').textContent = 'Editar producto'
  document.getElementById('btn-guardar').textContent = 'Guardar cambios'
  document.getElementById('btn-cancelar-edicion').classList.remove('oculto')

  document.getElementById('ayuda-imagen').textContent = 'Foto actual conservada si no eliges un archivo nuevo.'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function limpiarFormulario() {
  document.getElementById('form-producto').reset()
  document.getElementById('producto-id').value = ''
  document.getElementById('titulo-formulario').textContent = 'Nuevo producto'
  document.getElementById('btn-guardar').textContent = 'Guardar producto'
  document.getElementById('btn-cancelar-edicion').classList.add('oculto')
  document.getElementById('ayuda-imagen').textContent =
    'Obligatoria al crear un producto. Al editar, deja este campo vacío para conservar la foto actual.'
  ocultarError(document.getElementById('error-admin'))
  document.getElementById('exito-admin').classList.add('oculto')
}

async function guardarProducto(evento) {
  evento.preventDefault()

  const error = document.getElementById('error-admin')
  const exito = document.getElementById('exito-admin')
  ocultarError(error)
  exito.classList.add('oculto')

  const id = document.getElementById('producto-id').value
  const nombre = document.getElementById('nombre').value.trim()
  const precio = document.getElementById('precio').value
  const categoria = document.getElementById('categoria').value.trim()
  const stock = document.getElementById('stock').value
  const descripcion = document.getElementById('descripcion').value.trim()
  const archivo = document.getElementById('imagen').files[0]

  if (!nombre || !precio || !categoria || stock === '' || !descripcion) {
    mostrarError(error, 'Completa todos los campos obligatorios')
    return
  }

  if (!id && !archivo) {
    mostrarError(error, 'La foto del producto es obligatoria al crear')
    return
  }

  const datos = new FormData()
  datos.append('nombre', nombre)
  datos.append('descripcion', descripcion)
  datos.append('precio', precio)
  datos.append('categoria', categoria)
  datos.append('stock', stock)

  if (archivo) {
    datos.append('imagen', archivo)
  }

  const boton = document.getElementById('btn-guardar')
  boton.disabled = true
  boton.textContent = id ? 'Guardando...' : 'Creando...'

  try {
    if (id) {
      await peticion(`/productos/${id}`, { metodo: 'PUT', cuerpo: datos })
      mostrarAviso('Producto actualizado correctamente')
    } else {
      await peticion('/productos', { metodo: 'POST', cuerpo: datos })
      mostrarAviso('Producto creado correctamente')
    }

    limpiarFormulario()
    await cargarTodo()
  } catch (err) {
    mostrarError(error, err.message)
  } finally {
    boton.disabled = false
    boton.textContent = id ? 'Guardar cambios' : 'Guardar producto'
  }
}

async function eliminarProducto(producto) {
  if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return

  try {
    await peticion(`/productos/${producto._id}`, { metodo: 'DELETE' })
    mostrarAviso('Producto eliminado')
    await cargarTodo()
  } catch (error) {
    mostrarAviso(error.message, 'error')
  }
}

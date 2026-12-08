const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

const ESTADOS = ['pendiente', 'enviado', 'entregado']

// POST /pedidos (cliente)
const crear = async (req, res) => {
  try {
    const { items } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido debe incluir al menos un producto' })
    }

    // Agrupa las cantidades por producto para evitar repetidos
    const cantidades = new Map()

    for (const item of items) {
      const id = String(item.producto || '')
      const cantidad = Number(item.cantidad)

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ mensaje: 'Uno de los productos del pedido no es válido' })
      }

      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'Las cantidades deben ser números enteros mayores que cero' })
      }

      cantidades.set(id, (cantidades.get(id) || 0) + cantidad)
    }

    const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } })

    if (productos.length !== cantidades.size) {
      return res.status(404).json({ mensaje: 'Uno de los productos del pedido ya no existe' })
    }

    // Se validan los precios y el stock con los datos de la base de datos
    let total = 0
    const itemsPedido = []

    for (const producto of productos) {
      const cantidad = cantidades.get(producto._id.toString())

      if (producto.stock < cantidad) {
        return res.status(400).json({
          mensaje: `No hay stock suficiente de "${producto.nombre}". Disponible: ${producto.stock}`
        })
      }

      total += producto.precio * cantidad
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad
      })
    }

    // Se descuenta el stock de cada producto
    for (const producto of productos) {
      producto.stock -= cantidades.get(producto._id.toString())
      await producto.save()
    }

    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsPedido,
      total: Number(total.toFixed(2)),
      estado: 'pendiente'
    })

    return res.status(201).json(pedido)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo crear el pedido' })
  }
}

// GET /pedidos/mis-pedidos (cliente)
const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo obtener tu historial de pedidos' })
  }
}

// GET /pedidos (admin)
const listar = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 })

    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudieron obtener los pedidos' })
  }
}

// PUT /pedidos/:id/estado (admin)
const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: 'El estado debe ser pendiente, enviado o entregado' })
    }

    const pedido = await Pedido.findByIdAndUpdate(id, { estado }, { new: true })

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    return res.status(200).json(pedido)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo actualizar el estado del pedido' })
  }
}

module.exports = { crear, misPedidos, listar, cambiarEstado }

const mongoose = require('mongoose')

const itemSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Producto',
      required: true
    },
    nombre: {
      type: String,
      required: true
    },
    precio: {
      type: Number,
      required: true,
      min: 0
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'La cantidad debe ser un número entero'
      }
    }
  },
  { _id: false }
)

const pedidoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },
    items: {
      type: [itemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'El pedido debe incluir al menos un producto'
      }
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    estado: {
      type: String,
      enum: ['pendiente', 'enviado', 'entregado'],
      default: 'pendiente'
    },
    fecha: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
)

module.exports = mongoose.model('Pedido', pedidoSchema)

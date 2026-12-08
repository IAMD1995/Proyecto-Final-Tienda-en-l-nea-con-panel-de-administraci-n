const mongoose = require('mongoose')

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El email no tiene un formato válido']
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
    },
    rol: {
      type: String,
      enum: ['cliente', 'admin'],
      default: 'cliente'
    },
    fechaRegistro: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
)

module.exports = mongoose.model('Usuario', usuarioSchema)

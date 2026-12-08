require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const path = require('path')

const authRoutes = require('./routes/auth')
const productoRoutes = require('./routes/productos')
const pedidoRoutes = require('./routes/pedidos')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// Fotos de los productos subidas con multer
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rutas de la API
app.use('/auth', authRoutes)
app.use('/productos', productoRoutes)
app.use('/pedidos', pedidoRoutes)

// Frontend estático (se abre en http://localhost:3000)
app.use(express.static(path.join(__dirname, '..', 'frontend')))

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Recurso no encontrado' })
})

// Manejador centralizado de errores
app.use((error, req, res, next) => { // eslint-disable-line no-unused-vars
  if (error.name === 'MulterError') {
    const mensaje =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'La imagen supera el tamaño máximo de 5 MB'
        : 'No se pudo subir la imagen'
    return res.status(400).json({ mensaje })
  }

  if (error.status) {
    return res.status(error.status).json({ mensaje: error.message })
  }

  if (error.name === 'ValidationError') {
    const mensajes = Object.values(error.errors).map((campo) => campo.message)
    return res.status(400).json({ mensaje: mensajes[0] })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ mensaje: 'El identificador enviado no es válido' })
  }

  console.error(error)
  return res.status(500).json({ mensaje: 'Error interno del servidor' })
})

const iniciar = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('Falta la variable MONGODB_URI. Revisa el archivo .env')
    process.exit(1)
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('MongoDB conectado')
    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message)
    process.exit(1)
  }
}

iniciar()

require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const productos = [
  {
    nombre: 'Mouse inalámbrico',
    descripcion: 'Mouse óptico con 6 botones y receptor USB. Batería de larga duración.',
    precio: 850,
    categoria: 'accesorios',
    stock: 20,
    imagen: 'uploads/mouse.jpg'
  },
  {
    nombre: 'Teclado mecánico RGB',
    descripcion: 'Teclado mecánico con interruptores táctiles y retroiluminación RGB.',
    precio: 2450,
    categoria: 'perifericos',
    stock: 12,
    imagen: 'uploads/teclado.jpg'
  },
  {
    nombre: 'Audífonos Bluetooth',
    descripcion: 'Audífonos inalámbricos con cancelación pasiva de ruido y 20 horas de uso.',
    precio: 1890,
    categoria: 'audio',
    stock: 15,
    imagen: 'uploads/audifonos.jpg'
  },
  {
    nombre: 'Monitor LED 24" Full HD',
    descripcion: 'Monitor de 24 pulgadas, resolución 1920x1080 y entrada HDMI.',
    precio: 8500,
    categoria: 'monitores',
    stock: 8,
    imagen: 'uploads/monitor.jpg'
  },
  {
    nombre: 'Cámara web Full HD',
    descripcion: 'Cámara web Full HD con micrófono integrado y base ajustable.',
    precio: 1250,
    categoria: 'perifericos',
    stock: 18,
    imagen: 'uploads/webcam.jpg'
  },
  {
    nombre: 'Base ergonómica para laptop',
    descripcion: 'Base de aluminio que mejora la ventilación y la postura de trabajo.',
    precio: 780,
    categoria: 'accesorios',
    stock: 25,
    imagen: 'uploads/base-laptop.jpg'
  }
]

const sembrar = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('MongoDB conectado')

    // Borrar datos anteriores para no duplicar registros
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    const administrador = await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@tienda.com',
      password: await bcrypt.hash('admin123', 10),
      rol: 'admin'
    })

    const cliente = await Usuario.create({
      nombre: 'Cliente de prueba',
      email: 'cliente@tienda.com',
      password: await bcrypt.hash('cliente123', 10),
      rol: 'cliente'
    })

    console.log('Datos de prueba creados')
    console.log(`Admin:   ${administrador.email} / admin123`)
    console.log(`Cliente: ${cliente.email} / cliente123`)
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()

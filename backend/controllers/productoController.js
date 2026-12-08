const mongoose = require('mongoose')
const path = require('path')
const Producto = require('../models/Producto')

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const rutaImagen = (archivo) =>
  archivo ? path.posix.join('uploads', archivo.filename) : null

// GET /productos?buscar=mouse&categoria=accesorios
const listar = async (req, res) => {
  try {
    const { buscar, categoria } = req.query
    const filtro = {}

    if (buscar && String(buscar).trim()) {
      filtro.nombre = new RegExp(escaparRegex(String(buscar).trim()), 'i')
    }

    if (categoria && String(categoria).trim()) {
      filtro.categoria = String(categoria).trim().toLowerCase()
    }

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 })
    return res.status(200).json(productos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo obtener el catálogo' })
  }
}

// GET /productos/:id
const obtener = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const producto = await Producto.findById(id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    return res.status(200).json(producto)
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo obtener el producto' })
  }
}

// POST /productos (admin)
const crear = async (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body

    if (!req.file) {
      return res.status(400).json({ mensaje: 'La foto del producto es obligatoria' })
    }

    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen: rutaImagen(req.file)
    })

    return res.status(201).json(producto)
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((campo) => campo.message)
      return res.status(400).json({ mensaje: mensajes[0] })
    }
    return res.status(500).json({ mensaje: 'No se pudo crear el producto' })
  }
}

// PUT /productos/:id (admin)
const actualizar = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const producto = await Producto.findById(id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const { nombre, descripcion, precio, categoria, stock } = req.body

    if (nombre !== undefined) producto.nombre = nombre
    if (descripcion !== undefined) producto.descripcion = descripcion
    if (precio !== undefined) producto.precio = precio
    if (categoria !== undefined) producto.categoria = categoria
    if (stock !== undefined) producto.stock = stock
    if (req.file) producto.imagen = rutaImagen(req.file)

    await producto.save()
    return res.status(200).json(producto)
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((campo) => campo.message)
      return res.status(400).json({ mensaje: mensajes[0] })
    }
    return res.status(500).json({ mensaje: 'No se pudo actualizar el producto' })
  }
}

// DELETE /productos/:id (admin)
const eliminar = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const producto = await Producto.findByIdAndDelete(id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    return res.status(200).json({ mensaje: 'Producto eliminado correctamente' })
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo eliminar el producto' })
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar }

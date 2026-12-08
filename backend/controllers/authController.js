const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

const generarToken = (usuario) =>
  jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  })

const datosPublicos = (usuario) => ({
  id: usuario._id,
  nombre: usuario.nombre,
  email: usuario.email,
  rol: usuario.rol
})

// POST /auth/registro
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'El nombre, el email y la contraseña son obligatorios' })
    }

    const emailNormalizado = String(email).trim().toLowerCase()
    const existente = await Usuario.findOne({ email: emailNormalizado })

    if (existente) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' })
    }

    const passwordEncriptada = await bcrypt.hash(password, 10)

    const usuario = await Usuario.create({
      nombre: String(nombre).trim(),
      email: emailNormalizado,
      password: passwordEncriptada,
      rol: 'cliente'
    })

    return res.status(201).json({
      mensaje: 'Cuenta creada correctamente',
      usuario: datosPublicos(usuario)
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' })
    }
    return res.status(400).json({ mensaje: error.message })
  }
}

// POST /auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'El email y la contraseña son obligatorios' })
    }

    const usuario = await Usuario.findOne({ email: String(email).trim().toLowerCase() })

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const passwordCorrecta = await bcrypt.compare(password, usuario.password)

    if (!passwordCorrecta) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    return res.status(200).json({
      token: generarToken(usuario),
      usuario: datosPublicos(usuario)
    })
  } catch (error) {
    return res.status(500).json({ mensaje: 'No se pudo iniciar sesión' })
  }
}

module.exports = { registro, login }

const jwt = require('jsonwebtoken')

// Verifica el token JWT enviado en el encabezado Authorization
const verificarToken = (req, res, next) => {
  const encabezado = req.headers.authorization || ''

  if (!encabezado.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'No se envió un token de sesión' })
  }

  try {
    const datos = jwt.verify(encabezado.slice(7), process.env.JWT_SECRET)
    req.usuario = { id: datos.id, rol: datos.rol }
    next()
  } catch (error) {
    return res.status(401).json({ mensaje: 'La sesión no es válida o expiró' })
  }
}

// Permite el paso únicamente al rol administrador
const soloAdmin = (req, res, next) => {
  if (req.usuario && req.usuario.rol === 'admin') {
    return next()
  }
  return res.status(403).json({ mensaje: 'No tienes permisos para realizar esta acción' })
}

module.exports = { verificarToken, soloAdmin }

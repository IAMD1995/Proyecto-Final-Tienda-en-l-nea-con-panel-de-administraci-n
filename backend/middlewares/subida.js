const multer = require('multer')
const path = require('path')
const fs = require('fs')

const carpetaUploads = path.join(__dirname, '..', 'uploads')
fs.mkdirSync(carpetaUploads, { recursive: true })

const almacenamiento = multer.diskStorage({
  destination: (req, archivo, cb) => cb(null, carpetaUploads),
  filename: (req, archivo, cb) => {
    const extension = path.extname(archivo.originalname).toLowerCase()
    const nombre = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    cb(null, nombre)
  }
})

const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

const filtrarImagen = (req, archivo, cb) => {
  if (!tiposPermitidos.includes(archivo.mimetype)) {
    const error = new Error('El archivo debe ser una imagen (jpg, png, webp o gif)')
    error.status = 400
    return cb(error)
  }
  cb(null, true)
}

// Recibe la foto del producto en el campo "imagen"
const subirImagen = multer({
  storage: almacenamiento,
  fileFilter: filtrarImagen,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('imagen')

module.exports = subirImagen

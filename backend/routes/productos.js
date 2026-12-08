const express = require('express')
const {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar
} = require('../controllers/productoController')
const { verificarToken, soloAdmin } = require('../middlewares/auth')
const subirImagen = require('../middlewares/subida')

const router = express.Router()

router.get('/', listar)
router.get('/:id', obtener)

router.post('/', verificarToken, soloAdmin, subirImagen, crear)
router.put('/:id', verificarToken, soloAdmin, subirImagen, actualizar)
router.delete('/:id', verificarToken, soloAdmin, eliminar)

module.exports = router

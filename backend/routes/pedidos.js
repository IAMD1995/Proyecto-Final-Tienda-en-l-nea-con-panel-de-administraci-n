const express = require('express')
const {
  crear,
  misPedidos,
  listar,
  cambiarEstado
} = require('../controllers/pedidoController')
const { verificarToken, soloAdmin } = require('../middlewares/auth')

const router = express.Router()

router.post('/', verificarToken, crear)
router.get('/mis-pedidos', verificarToken, misPedidos)

router.get('/', verificarToken, soloAdmin, listar)
router.put('/:id/estado', verificarToken, soloAdmin, cambiarEstado)

module.exports = router

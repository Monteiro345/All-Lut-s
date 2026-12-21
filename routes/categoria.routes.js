const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoria.controller');

router.get('/', categoriaController.listar);
router.get('/nova', categoriaController.mostrarCriar);
router.post('/nova', categoriaController.criar);
router.get('/:id/editar', categoriaController.mostrarEditar);
router.post('/:id/editar', categoriaController.editar);
router.post('/:id/apagar', categoriaController.apagar);

module.exports = router;
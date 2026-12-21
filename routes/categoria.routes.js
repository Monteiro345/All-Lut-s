const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoria.controller');

// A listagem e os formulários estão no modal da página /gestao.
router.get('/', (req, res) => res.redirect('/gestao?categorias=1'));
router.post('/nova', categoriaController.criar);
router.post('/:id/editar', categoriaController.editar);
router.post('/:id/apagar', categoriaController.apagar);

module.exports = router;

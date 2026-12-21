// routes/catalogo.routes.js
const express = require('express');
const router = express.Router();
const catalogoController = require('../controllers/catalogo.controller');

router.get('/', catalogoController.listarCatalogo);
router.get('/lut/:id', catalogoController.mostrarDetalhe);
router.get('/pack/:id', catalogoController.mostrarDetalhePack);

module.exports = router;
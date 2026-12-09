const express = require('express');
const router = express.Router();
const { exigirLogin } = require('../middleware/auth.middleware');
const encomendaController = require('../controllers/encomenda.controller');

router.post('/comprar', exigirLogin, encomendaController.comprarProduto);
router.post('/:id/remover', exigirLogin, encomendaController.removerEncomenda);

module.exports = router;
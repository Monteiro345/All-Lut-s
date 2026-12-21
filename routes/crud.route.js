const express = require('express');
const router = express.Router();
const { exigirLogin } = require('../middleware/auth.middleware');
const crudController = require('../controllers/crud.controller');

router.get('/', exigirLogin, crudController.paginaGestao);

router.post('/luts', exigirLogin, crudController.criarLutController);
router.post('/luts/:id/atualizar', exigirLogin, crudController.atualizarLutController);
router.post('/luts/:id/apagar', exigirLogin, crudController.apagarLutController);

router.post('/packs', exigirLogin, crudController.criarPackController);
router.post('/packs/:id/atualizar', exigirLogin, crudController.atualizarPackController);
router.post('/packs/:id/apagar', exigirLogin, crudController.apagarPackController);

module.exports = router;
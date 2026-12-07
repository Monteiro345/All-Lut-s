const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/cliente.controller');
const { exigirLogin } = require('../middleware/auth.middleware');

router.get('/login', clienteController.mostrarLogin);
router.post('/login', clienteController.processarLogin);
router.get('/registo', clienteController.mostrarRegisto);
router.post('/registo', clienteController.processarRegisto);
router.post('/logout', clienteController.logout);

router.get('/cliente', exigirLogin, clienteController.dashboardCliente);
router.post('/cliente/comprar', exigirLogin, clienteController.comprarLut);
router.post('/cliente/perfil', exigirLogin, clienteController.atualizarPerfil);

module.exports = router;
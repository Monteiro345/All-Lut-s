// index.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const { carregarUtilizadorAtual } = require('./middleware/auth.middleware');
const errorMiddleware = require('./middleware/error.middleware');
const catalogoRoutes = require('./routes/catalogo.routes');
const clienteRoutes = require('./routes/cliente.routes');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));

app.use(carregarUtilizadorAtual);
app.use('/', catalogoRoutes);
app.use('/', clienteRoutes);

app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Servidor ativo em http://localhost:${port}`);
});
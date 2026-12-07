// index.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const pool = require('./models/db');
const { carregarUtilizadorAtual } = require('./middleware/auth.middleware');
const clienteRoutes = require('./routes/cliente.routes');
const errorMiddleware = require('./middleware/error.middleware');
const catalogoRoutes = require('./routes/catalogo.routes');


require('dotenv').config();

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

app.use('/', catalogoRoutes);

app.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, nome, descricao, preco, espaco_cor, perfil_entrada FROM lut WHERE ativo = $1 ORDER BY id',
      [true]
    );
    res.render('index', {
      title: "All Lut's",
      luts: result.rows
    });
  } catch (err) {
    next(err);
  }
});

app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Servidor ativo em http://localhost:${port}`);
});
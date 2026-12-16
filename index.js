require('dotenv').config();
const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');

const { carregarUtilizadorAtual, exigirGestor } = require('./middleware/auth.middleware');
const errorMiddleware = require('./middleware/error.middleware');

const catalogoRoutes = require('./routes/catalogo.routes');
const clienteRoutes = require('./routes/cliente.routes');
const encomendaRoutes = require('./routes/encomenda.routes');
const crudRoutes = require('./routes/crud.route');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layouts/main');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));

app.use((req, res, next) => {
  const cookies = {};
  const rawCookie = req.headers.cookie;
  if (rawCookie) {
    rawCookie.split(';').forEach((parte) => {
      const idx = parte.indexOf('=');
      if (idx > -1) {
        const chave = parte.slice(0, idx).trim();
        const valor = parte.slice(idx + 1).trim();
        cookies[chave] = decodeURIComponent(valor);
      }
    });
  }
  req.cookies = cookies;
  next();
});

app.use(carregarUtilizadorAtual);

app.use('/', catalogoRoutes);
app.use('/cliente', clienteRoutes);
app.use('/encomendas', encomendaRoutes);
app.use('/gestao', exigirGestor, crudRoutes);

app.use((req, res) => {
  res.status(404).render('index', {
    title: "Página não encontrada | All Lut's",
    erro: 'A página que procuras não existe.'
  });
});

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Servidor ativo em http://localhost:${PORT}`);
});
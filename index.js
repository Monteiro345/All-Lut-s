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
const categoriaRoutes = require('./routes/categoria.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layouts/main');

app.use((req, res, next) => { res.locals.utilizadorAtual = null; next(); });

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));

app.use((req, res, next) => {
  const cookies = Object.create(null);
  const rawCookie = req.headers.cookie;
  if (rawCookie) {
    rawCookie.split(';').forEach((parte) => {
      const idx = parte.indexOf('=');
      if (idx > -1) {
        const chave = parte.slice(0, idx).trim();
        const valor = parte.slice(idx + 1).trim();
        try { cookies[chave] = decodeURIComponent(valor); } catch (err) { /* Cookie inválido. */ }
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
app.use('/categorias', exigirGestor, categoriaRoutes);

app.use((req, res) => {
  res.status(404).render('erro', {
    title: 'Página não encontrada', mensagem: 'A página que procuras não existe.'
  });
});

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Servidor ativo em http://localhost:${PORT}`);
});
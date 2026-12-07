const utilizadorModel = require('../models/utilizador.model');

async function carregarUtilizadorAtual(req, res, next) {
  try {
    res.locals.utilizadorAtual = null;
    const rawCookie = req.headers.cookie || '';
    const partes = rawCookie.split(';');
    let userId = null;

    for (let i = 0; i < partes.length; i++) {
      const pedaco = partes[i].trim();
      if (pedaco.startsWith('all_luts_user=')) {
        userId = Number(pedaco.slice('all_luts_user='.length));
      }
    }

    if (userId && Number.isInteger(userId) && userId > 0) {
      const user = await utilizadorModel.buscarPorId(userId);
      if (user) {
        req.utilizador = user;
        res.locals.utilizadorAtual = user;
      }
    }

    next();
  } catch (err) {
    next(err);
  }
}

function exigirLogin(req, res, next) {
  if (!req.utilizador) {
    return res.redirect('/login');
  }
  next();
}

module.exports = {
  carregarUtilizadorAtual,
  exigirLogin
};
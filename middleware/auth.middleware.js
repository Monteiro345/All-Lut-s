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
  if (!req.utilizador && !res.locals.utilizadorAtual) {
    return res.redirect('/cliente/login');
  }
  if (!req.utilizador && res.locals.utilizadorAtual) {
    req.utilizador = res.locals.utilizadorAtual;
  }
  next();
}

function exigirGestor(req, res, next) {
  const user = req.utilizador || res.locals.utilizadorAtual;
  if (!user) {
    return res.redirect('/cliente/login');
  }

  const papel = String(user.papel || user.role || '').trim().toLowerCase();
  if (papel !== 'admin' && papel !== 'gestor') {
    return res.status(403).send('Acesso reservado a administradores/gestores.');
  }

  req.utilizador = user;
  next();
}

module.exports = {
  carregarUtilizadorAtual,
  exigirLogin,
  exigirGestor
};
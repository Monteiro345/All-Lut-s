const crypto = require('crypto');
const utilizadorModel = require('../models/utilizador.model');

// Sessões temporárias, guardadas no servidor (não no browser).
const sessoes = {};
const duracao = 2 * 60 * 60 * 1000;
const opcoes = { httpOnly: true, sameSite: 'strict', path: '/' };

function terminarSessao(req, res) {
  const token = req.cookies.all_luts_session;
  if (token && /^[a-f0-9]{64}$/.test(token)) delete sessoes[token];
  res.clearCookie('all_luts_session', opcoes);
}

function iniciarSessao(req, res, id) {
  terminarSessao(req, res);
  for (const chave in sessoes) {
    if (sessoes[chave].validade <= Date.now()) delete sessoes[chave];
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessoes[token] = { id: id, validade: Date.now() + duracao };
  res.cookie('all_luts_session', token, { ...opcoes, maxAge: duracao });
}

async function carregarUtilizadorAtual(req, res, next) {
  res.locals.utilizadorAtual = null;
  try {
    const token = req.cookies.all_luts_session;
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      const sessao = sessoes[token];
      if (sessao && sessao.validade > Date.now()) {
        const user = await utilizadorModel.buscarPorId(sessao.id);
        if (user) {
          req.utilizador = user;
          res.locals.utilizadorAtual = user;
        } else terminarSessao(req, res);
      } else terminarSessao(req, res);
    }
    next();
  } catch (err) { next(err); }
}

function exigirLogin(req, res, next) {
  if (!req.utilizador) return res.redirect('/cliente/login');
  next();
}

function exigirGestor(req, res, next) {
  if (!req.utilizador) return res.redirect('/cliente/login');
  if (req.utilizador.papel !== 'admin') {
    return res.status(403).render('erro', { title: 'Acesso reservado', mensagem: 'Acesso reservado a administradores.' });
  }
  next();
}

module.exports = { iniciarSessao, terminarSessao, carregarUtilizadorAtual, exigirLogin, exigirGestor };

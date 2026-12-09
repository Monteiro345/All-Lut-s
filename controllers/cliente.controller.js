const bcrypt = require('bcrypt');
const utilizadorModel = require('../models/utilizador.model');
const encomendaModel = require('../models/encomenda.model');
const lutModel = require('../models/lut.model');

const COOKIE_OPCOES = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/'
};

async function mostrarLogin(req, res) {
  res.render('cliente/login', {
    title: "Login | All Lut's",
    erro: null
  });
}

async function processarLogin(req, res, next) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).render('cliente/login', {
        title: "Login | All Lut's",
        erro: 'Preenche o email e a palavra-passe.'
      });
    }

    const user = await utilizadorModel.buscarPorEmail(email);
    if (!user) {
      return res.status(401).render('cliente/login', {
        title: "Login | All Lut's",
        erro: 'Credenciais inválidas.'
      });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).render('cliente/login', {
        title: "Login | All Lut's",
        erro: 'Credenciais inválidas.'
      });
    }

    res.cookie('all_luts_user', String(user.id), COOKIE_OPCOES);
    res.redirect('/cliente');
  } catch (err) {
    next(err);
  }
}

async function mostrarRegisto(req, res) {
  res.render('cliente/registo', {
    title: "Registo | All Lut's",
    erro: null,
    valores: {}
  });
}

async function processarRegisto(req, res, next) {
  try {
    const nome = (req.body.nome || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!nome || nome.length < 2 || !email || password.length < 4) {
      return res.status(400).render('cliente/registo', {
        title: "Registo | All Lut's",
        erro: 'Preenche o nome, um email válido e uma palavra-passe (mínimo 4 caracteres).',
        valores: { nome, email }
      });
    }

    const existente = await utilizadorModel.buscarPorEmail(email);
    if (existente) {
      return res.status(400).render('cliente/registo', {
        title: "Registo | All Lut's",
        erro: 'Já existe uma conta com esse email.',
        valores: { nome, email }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const novoUser = await utilizadorModel.criarUtilizador({
      nome,
      email,
      passwordHash,
      papel: 'cliente'
    });

    res.cookie('all_luts_user', String(novoUser.id), COOKIE_OPCOES);
    res.redirect('/cliente');
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.clearCookie('all_luts_user', { path: '/' });
  res.redirect('/cliente/login');
}

async function dashboardCliente(req, res, next) {
  try {
    const encomendas = await encomendaModel.listarEncomendasPorUtilizador(req.utilizador.id);
    const lutsDisponiveis = await lutModel.getAllActiveLuts();

    res.render('cliente/area', {
      title: "Área do Cliente | All Lut's",
      encomendas,
      lutsDisponiveis,
      erro: null,
      sucesso: req.query.sucesso === 'encomenda_concluida' ? 'Encomenda concluída com sucesso.' : null
    });
  } catch (err) {
    next(err);
  }
}

async function comprarLut(req, res, next) {
  try {
    const lutId = Number(req.body.lut_id);
    const quantidade = Number(req.body.quantidade || 1);

    if (!Number.isInteger(lutId) || lutId <= 0 || !Number.isInteger(quantidade) || quantidade <= 0) {
      return res.status(400).redirect('/cliente');
    }

    await encomendaModel.criarEncomendaSimples({
      utilizadorId: req.utilizador.id,
      lutId,
      quantidade
    });

    res.redirect('/cliente');
  } catch (err) {
    next(err);
  }
}

async function atualizarPerfil(req, res, next) {
  try {
    const nome = (req.body.nome || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();

    const encomendas = await encomendaModel.listarEncomendasPorUtilizador(req.utilizador.id);
    const lutsDisponiveis = await lutModel.getAllActiveLuts();

    if (!nome || nome.length < 2 || !email) {
      return res.status(400).render('cliente/area', {
        title: "Área do Cliente | All Lut's",
        encomendas,
        lutsDisponiveis,
        erro: 'Nome e email são obrigatórios.',
        sucesso: null
      });
    }

    const atualizado = await utilizadorModel.atualizarPerfil(req.utilizador.id, { nome, email });
    res.locals.utilizadorAtual = atualizado;

    res.render('cliente/area', {
      title: "Área do Cliente | All Lut's",
      encomendas,
      lutsDisponiveis,
      erro: null,
      sucesso: 'Perfil atualizado com sucesso.'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  mostrarLogin,
  processarLogin,
  mostrarRegisto,
  processarRegisto,
  logout,
  dashboardCliente,
  comprarLut,
  atualizarPerfil
};
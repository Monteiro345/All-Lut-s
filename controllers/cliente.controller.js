const utilizadorModel = require('../models/utilizador.model');
const encomendaModel = require('../models/encomenda.model');
const lutModel = require('../models/lut.model');

const { iniciarSessao, terminarSessao } = require('../middleware/auth.middleware');
const { texto, emailValido } = require('../utils/validation');

async function mostrarLogin(req, res) {
  res.render('cliente/login', {
    title: "Login | All Lut's",
    erro: null
  });
}

async function processarLogin(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!emailValido(email) || !password || password.length > 100) {
      return res.status(400).render('cliente/login', {
        title: "Login | All Lut's",
        erro: 'Preencha o email e a palavra-passe.'
      });
    }

    const user = await utilizadorModel.buscarPorEmail(email);

    if (!user || user.password !== password) {
      return res.status(401).render('cliente/login', {
        title: "Login | All Lut's",
        erro: 'Credenciais inválidas.'
      });
    }

    iniciarSessao(req, res, user.id);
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
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!texto(nome, 2, 120) || !emailValido(email) || password.length < 4 || password.length > 100) {
      return res.status(400).render('cliente/registo', {
        title: "Registo | All Lut's",
        erro: 'Preenche o nome, um email válido e uma palavra-passe (mínimo 4 e máximo 100 caracteres).',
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

    const novoUser = await utilizadorModel.criarUtilizador({
      nome,
      email,
      password,
      papel: 'cliente'
    });

    iniciarSessao(req, res, novoUser.id);
    res.redirect('/cliente');
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  terminarSessao(req, res);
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

    if (!Number.isInteger(lutId) || lutId <= 0 || !Number.isInteger(quantidade) || quantidade <= 0 || quantidade > 99) {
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
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    const encomendas = await encomendaModel.listarEncomendasPorUtilizador(req.utilizador.id);
    const lutsDisponiveis = await lutModel.getAllActiveLuts();

    if (!texto(nome, 2, 120) || !emailValido(email)) {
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
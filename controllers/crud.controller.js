const { texto, inteiro, precoValido, listaIds } = require('../utils/validation');
const pool = require('../models/db');
const lutModel = require('../models/lut.model');
const packModel = require('../models/pack.model');

async function listarCategorias() {
  const res = await pool.query('SELECT id, nome, descricao FROM categoria ORDER BY nome ASC');
  return res.rows;
}

function dadosValidos(body, tipo) {
  if (!texto(body.nome, 2, 140) || !texto(body.descricao || '', 0, 2000) || !precoValido(body.preco)) return false;
  if (body.ativo !== 'true' && body.ativo !== 'false') return false;
  if (tipo === 'lut') return inteiro(body.categoria_id, 1, 2147483647) && texto(body.espaco_cor, 1, 50) && texto(body.perfil_entrada, 1, 60) && listaIds(body.software_ids) !== null;
  return inteiro(body.desconto_percentagem, 0, 90) && listaIds(body.lut_ids) !== null && listaIds(body.lut_ids).length > 0;
}

async function paginaGestao(req, res, next) {
  try {
    const [luts, packs, categorias] = await Promise.all([
      lutModel.getAllLutsGestao(),
      packModel.getAllPacksGestao(),
      listarCategorias()
    ]);

    let lutEditar = null;
    if (req.query.editarLut) {
      lutEditar = await lutModel.getLutById(req.query.editarLut);
    }

    let packEditar = null;
    if (req.query.editarPack) {
      packEditar = await packModel.getPackById(req.query.editarPack);
    }

    const software = await lutModel.listarSoftware();
    const softwareSelecionado = lutEditar ? await lutModel.buscarAssociacoes(lutEditar.id) : [];
    const lutsSelecionadas = packEditar ? await packModel.buscarAssociacoes(packEditar.id) : [];
    res.render('gestao/crud', {
      software, softwareSelecionado, lutsSelecionadas,
      title: "Gestão CRUD | All Lut's",
      luts,
      packs,
      categorias,
      lutEditar,
      packEditar,
      abrirCategorias: req.query.categorias === '1',
      sucesso: req.query.sucesso || null,
      erro: req.query.erro || null
    });
  } catch (err) {
    next(err);
  }
}

async function criarLutController(req, res, next) {
  try {
    if (!dadosValidos(req.body, 'lut')) return res.redirect('/gestao?erro=Verifica+os+campos+e+as+associacoes');
    const criada = await lutModel.criarLut({
      categoriaId: req.body.categoria_id,
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      espacoCor: req.body.espaco_cor,
      perfilEntrada: req.body.perfil_entrada,
      imagemPreview: null,
      softwareIds: listaIds(req.body.software_ids),
      ativo: req.body.ativo !== 'false'
    });

    if (!criada) {
      return res.redirect('/gestao?erro=Dados+de+LUT+invalidos');
    }

    return res.redirect('/gestao?sucesso=LUT+criada+com+sucesso');
  } catch (err) {
    next(err);
  }
}

async function atualizarLutController(req, res, next) {
  try {
    if (!dadosValidos(req.body, 'lut')) return res.redirect('/gestao?erro=Verifica+os+campos+e+as+associacoes');
    const anterior = await lutModel.getLutById(req.params.id);
    if (!anterior) return res.redirect('/gestao?erro=LUT+nao+encontrada');
    const atualizada = await lutModel.atualizarLut(req.params.id, {
      categoriaId: req.body.categoria_id,
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      espacoCor: req.body.espaco_cor,
      perfilEntrada: req.body.perfil_entrada,
      imagemPreview: anterior.imagem_preview,
      softwareIds: listaIds(req.body.software_ids),
      ativo: req.body.ativo !== 'false'
    });

    if (!atualizada) {
      return res.redirect('/gestao?erro=Nao+foi+possivel+atualizar+a+LUT');
    }

    return res.redirect('/gestao?sucesso=LUT+atualizada+com+sucesso');
  } catch (err) {
    next(err);
  }
}

async function apagarLutController(req, res, next) {
  try {
    const resultado = await lutModel.apagarLut(req.params.id);
    if (!resultado || !resultado.registo) {
      return res.redirect('/gestao?erro=LUT+nao+encontrada');
    }

    const msg = resultado.acao === 'apagada'
      ? 'LUT+apagada+com+sucesso'
      : 'LUT+desativada+por+ter+encomendas+ou+packs+associados';

    return res.redirect(`/gestao?sucesso=${msg}`);
  } catch (err) {
    next(err);
  }
}

async function criarPackController(req, res, next) {
  try {
    if (!dadosValidos(req.body, 'pack')) return res.redirect('/gestao?erro=Verifica+os+campos+e+as+associacoes');
    const criado = await packModel.criarPack({
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      descontoPercentagem: req.body.desconto_percentagem,
      lutIds: listaIds(req.body.lut_ids),
      ativo: req.body.ativo !== 'false'
    });

    if (!criado) {
      return res.redirect('/gestao?erro=Dados+de+Pack+invalidos');
    }

    return res.redirect('/gestao?sucesso=Pack+criado+com+sucesso');
  } catch (err) {
    next(err);
  }
}

async function atualizarPackController(req, res, next) {
  try {
    if (!dadosValidos(req.body, 'pack')) return res.redirect('/gestao?erro=Verifica+os+campos+e+as+associacoes');
    const atualizado = await packModel.atualizarPack(req.params.id, {
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      descontoPercentagem: req.body.desconto_percentagem,
      lutIds: listaIds(req.body.lut_ids),
      ativo: req.body.ativo !== 'false'
    });

    if (!atualizado) {
      return res.redirect('/gestao?erro=Nao+foi+possivel+atualizar+o+Pack');
    }

    return res.redirect('/gestao?sucesso=Pack+atualizado+com+sucesso');
  } catch (err) {
    next(err);
  }
}

async function apagarPackController(req, res, next) {
  try {
    const resultado = await packModel.apagarPack(req.params.id);
    if (!resultado || !resultado.registo) {
      return res.redirect('/gestao?erro=Pack+nao+encontrado');
    }

    const msg = resultado.acao === 'apagado'
      ? 'Pack+apagado+com+sucesso'
      : 'Pack+desativado+por+ter+encomendas+associadas';

    return res.redirect(`/gestao?sucesso=${msg}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  paginaGestao,
  criarLutController,
  atualizarLutController,
  apagarLutController,
  criarPackController,
  atualizarPackController,
  apagarPackController
};
const pool = require('../models/db');
const lutModel = require('../models/lut.model');
const packModel = require('../models/pack.model');

async function listarCategorias() {
  const res = await pool.query('SELECT id, nome FROM categoria ORDER BY nome ASC');
  return res.rows;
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

    res.render('gestao/crud', {
      title: "Gestão CRUD | All Lut's",
      luts,
      packs,
      categorias,
      lutEditar,
      packEditar,
      sucesso: req.query.sucesso || null,
      erro: req.query.erro || null
    });
  } catch (err) {
    next(err);
  }
}

async function criarLutController(req, res, next) {
  try {
    const criada = await lutModel.criarLut({
      categoriaId: req.body.categoria_id,
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      espacoCor: req.body.espaco_cor,
      perfilEntrada: req.body.perfil_entrada,
      imagemPreview: req.body.imagem_preview,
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
    const atualizada = await lutModel.atualizarLut(req.params.id, {
      categoriaId: req.body.categoria_id,
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      espacoCor: req.body.espaco_cor,
      perfilEntrada: req.body.perfil_entrada,
      imagemPreview: req.body.imagem_preview,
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
      : 'LUT+desativada+por+ter+encomendas+associadas';

    return res.redirect(`/gestao?sucesso=${msg}`);
  } catch (err) {
    next(err);
  }
}

async function criarPackController(req, res, next) {
  try {
    const criado = await packModel.criarPack({
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      descontoPercentagem: req.body.desconto_percentagem,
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
    const atualizado = await packModel.atualizarPack(req.params.id, {
      nome: req.body.nome,
      descricao: req.body.descricao,
      preco: req.body.preco,
      descontoPercentagem: req.body.desconto_percentagem,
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
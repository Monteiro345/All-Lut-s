const lutModel = require('../models/lut.model');

async function listarCatalogo(req, res, next) {
  try {
    const pesquisa = (req.query.q || '').trim();
    const tipo = (req.query.tipo || '').trim();

    const itens = await lutModel.pesquisarCatalogo({ pesquisa, tipo });

    res.render('index', {
      title: "All Lut's",
      luts: itens,
      produtos: itens,
      pesquisa,
      tipo
    });
  } catch (err) {
    next(err);
  }
}

async function mostrarDetalhe(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).send('ID inválido');
    }

    const lut = await lutModel.buscarLutPorId(id);
    if (!lut) {
      return res.status(404).send('LUT não encontrada');
    }

    const produtoComTipo = { ...lut, tipo: lut.tipo || 'lut' };

    return res.render('detalhe', {
      title: `${lut.nome} | All Lut's`,
      lut: produtoComTipo,
      produto: produtoComTipo,
      detalheLut: produtoComTipo,
      lutsDoPack: []
    });
  } catch (err) {
    return next(err);
  }
}

async function mostrarDetalhePack(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).send('ID inválido');
    }

    const pack = await lutModel.buscarPackPorId(id);
    if (!pack) {
      return res.status(404).send('Pack não encontrado');
    }

    const lutsDoPack = await lutModel.buscarLutsDoPack(id);
    const produtoComTipo = { ...pack, tipo: pack.tipo || 'pack' };

    return res.render('detalhe', {
      title: `${pack.nome} | All Lut's`,
      lut: null,
      produto: produtoComTipo,
      detalheLut: null,
      lutsDoPack
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listarCatalogo,
  mostrarDetalhe,
  mostrarDetalhePack
};
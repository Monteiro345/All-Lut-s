// controllers/catalogo.controller.js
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

    res.render('detalhe', {
      title: `${lut.nome} | All Lut's`,
      lut,
      produto: lut,
      detalheLut: lut
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarCatalogo,
  mostrarDetalhe
};
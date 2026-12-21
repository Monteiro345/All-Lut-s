const lutModel = require('../models/lut.model');
const packModel = require('../models/pack.model');

async function listarCatalogo(req, res, next) {
  try {
    const pesquisa = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 140) : '';
    const tipo = typeof req.query.tipo === 'string' ? req.query.tipo.trim() : '';

    let itens = [];
    if (tipo !== 'pack') {
      const luts = await lutModel.pesquisarCatalogo({ termo: pesquisa });
      luts.forEach(function(lut) {
        lut.tipo = 'lut';
        itens.push(lut);
      });
    }
    if (tipo !== 'lut') {
      const packs = await packModel.getAllActivePacks();
      packs.forEach(function(pack) {
        if (pack.nome.toLowerCase().includes(pesquisa.toLowerCase())) {
          pack.tipo = 'pack';
          itens.push(pack);
        }
      });
    }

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
    if (!lut || !lut.ativo) {
      return res.status(404).send('LUT não encontrada');
    }

    const produtoComTipo = { ...lut, tipo: lut.tipo || 'lut' };
    const software = await lutModel.buscarSoftwareDaLut(id);

    return res.render('detalhe', {
      title: `${lut.nome} | All Lut's`,
      lut: produtoComTipo,
      produto: produtoComTipo,
      detalheLut: produtoComTipo,
      lutsDoPack: [], software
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

    const pack = await packModel.getPackById(id);
    if (!pack || !pack.ativo) {
      return res.status(404).send('Pack não encontrado');
    }

    const lutsDoPack = await packModel.buscarLutsDoPack(id);
    const produtoComTipo = { ...pack, tipo: pack.tipo || 'pack' };

    return res.render('detalhe', {
      title: `${pack.nome} | All Lut's`,
      lut: null,
      produto: produtoComTipo,
      detalheLut: null,
      lutsDoPack, software: []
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
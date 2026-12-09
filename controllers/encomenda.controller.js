const encomendaModel = require('../models/encomenda.model');

async function comprarProduto(req, res, next) {
  try {
    const utilizadorId = req.utilizador?.id || res.locals.utilizadorAtual?.id || req.session?.utilizadorId || req.session?.userId || null;
    if (!utilizadorId) {
      return res.redirect('/cliente/login');
    }

    const tipo = (req.body.tipo || req.body.tipo_item || '').trim().toLowerCase();
    const itemId = Number(req.body.itemId || req.body.item_id || req.body.lut_id || req.body.pack_id);
    const quantidade = Number(req.body.quantidade || 1);

    const encomenda = await encomendaModel.criarEncomendaProduto({
      utilizadorId,
      tipo,
      itemId,
      quantidade
    });

    if (!encomenda) {
      return res.redirect(`/lut/${itemId}?erro=compra_invalida`);
    }

    return res.redirect('/cliente?sucesso=encomenda_concluida');
  } catch (err) {
    return next(err);
  }
}

async function removerEncomenda(req, res, next) {
  try {
    const utilizadorId = req.utilizador?.id || res.locals.utilizadorAtual?.id || null;
    if (!utilizadorId) {
      return res.redirect('/login');
    }

    const encomendaId = Number(req.params.id);
    if (!Number.isInteger(encomendaId) || encomendaId <= 0) {
      return res.redirect('/cliente');
    }

    await encomendaModel.removerEncomendaUtilizador({
      encomendaId,
      utilizadorId
    });

    return res.redirect('/cliente');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  comprarProduto,
  removerEncomenda
};
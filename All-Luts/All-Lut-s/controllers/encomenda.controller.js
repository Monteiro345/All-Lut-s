const encomendaModel = require('../models/encomenda.model');

async function comprarProduto(req, res, next) {
  try {
    const utilizadorId = req.utilizador.id;
    if (!utilizadorId) {
      return res.redirect('/cliente/login');
    }

    const tipo = typeof req.body.tipo === 'string' ? req.body.tipo.trim().toLowerCase() : '';
    const itemId = Number(req.body.itemId || req.body.item_id || req.body.lut_id || req.body.pack_id);
    const quantidade = Number(req.body.quantidade);

    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 99 || !Number.isInteger(itemId) || itemId < 1 || !['lut', 'pack'].includes(tipo)) {
      return res.status(400).render('erro', { title: 'Compra inválida', mensagem: 'Verifica o produto e a quantidade (1 a 99).' });
    }
    const encomenda = await encomendaModel.criarEncomendaProduto({
      utilizadorId,
      tipo,
      itemId,
      quantidade
    });

    if (!encomenda) {
      return res.status(400).render('erro', { title: 'Compra inválida', mensagem: 'Verifica o produto e a quantidade (1 a 99).' });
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
      return res.redirect('/cliente/login');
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
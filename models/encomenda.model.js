const pool = require('./db');

async function listarEncomendasPorUtilizador(utilizadorId) {
  const result = await pool.query(
    `SELECT e.id, e.data_criacao, e.estado, e.total,
            ie.id AS item_id, ie.quantidade, ie.preco_unitario,
            l.nome AS lut_nome, p.nome AS pack_nome
     FROM encomenda e
     LEFT JOIN item_encomenda ie ON ie.encomenda_id = e.id
     LEFT JOIN lut l ON l.id = ie.lut_id
     LEFT JOIN pack p ON p.id = ie.pack_id
     WHERE e.utilizador_id = $1
     ORDER BY e.id DESC, ie.id ASC`,
    [utilizadorId]
  );
  return result.rows;
}

async function buscarLutParaCompra(lutId) {
  const result = await pool.query(
    'SELECT id, nome, preco FROM lut WHERE id = $1 AND ativo = $2',
    [lutId, true]
  );
  return result.rows[0] || null;
}

async function criarEncomendaSimples({ utilizadorId, lutId, quantidade }) {
  const lut = await buscarLutParaCompra(lutId);
  if (!lut) {
    return null;
  }

  const precoUnitario = Number(lut.preco);
  const total = Number((precoUnitario * quantidade).toFixed(2));

  const encomendaRes = await pool.query(
    `INSERT INTO encomenda (utilizador_id, estado, total)
     VALUES ($1, $2, $3)
     RETURNING id, utilizador_id, data_criacao, estado, total`,
    [utilizadorId, 'concluida', total]
  );

  const encomenda = encomendaRes.rows[0];

  await pool.query(
    `INSERT INTO item_encomenda (encomenda_id, lut_id, pack_id, quantidade, preco_unitario)
     VALUES ($1, $2, NULL, $3, $4)`,
    [encomenda.id, lut.id, quantidade, precoUnitario]
  );

  return encomenda;
}

module.exports = {
  listarEncomendasPorUtilizador,
  criarEncomendaSimples
};
const pool = require('./db');

async function listarEncomendasPorUtilizador(utilizadorId) {
  const result = await pool.query(
    `SELECT
       e.id,
       e.utilizador_id,
       e.estado,
       e.total,
       e.data_criacao,
       COALESCE(SUM(ie.quantidade), 0)::integer AS total_itens,
       COALESCE(
         STRING_AGG(
           DISTINCT COALESCE(l.nome, p.nome) ||
           CASE WHEN ie.quantidade > 1 THEN ' (x' || ie.quantidade || ')' ELSE '' END,
           ', '
         ),
         'Sem itens'
       ) AS itens_resumo
     FROM encomenda e
     LEFT JOIN item_encomenda ie ON ie.encomenda_id = e.id
     LEFT JOIN lut l ON l.id = ie.lut_id
     LEFT JOIN pack p ON p.id = ie.pack_id
     WHERE e.utilizador_id = $1
       AND e.estado <> 'cancelada'
     GROUP BY e.id
     ORDER BY e.data_criacao DESC, e.id DESC`,
    [utilizadorId]
  );
  return result.rows;
}

async function criarEncomendaSimples({ utilizadorId, lutId, quantidade }) {
  return criarEncomendaProduto({
    utilizadorId,
    tipo: 'lut',
    itemId: lutId,
    quantidade
  });
}

async function criarEncomendaProduto({ utilizadorId, tipo, itemId, quantidade }) {
  const idUser = Number(utilizadorId);
  const idItem = Number(itemId);
  const qtd = Number(quantidade || 1);
  const tipoNormalizado = String(tipo || '').trim().toLowerCase();

  if (!Number.isInteger(idUser) || idUser <= 0) return null;
  if (!Number.isInteger(idItem) || idItem <= 0) return null;
  if (!Number.isInteger(qtd) || qtd <= 0 || qtd > 99) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let precoUnitario = null;
    let lutId = null;
    let packId = null;

    if (tipoNormalizado === 'lut') {
      const resLut = await client.query(
        'SELECT id, preco FROM lut WHERE id = $1 AND ativo = true',
        [idItem]
      );
      if (resLut.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }
      lutId = resLut.rows[0].id;
      precoUnitario = Number(resLut.rows[0].preco);
    } else if (tipoNormalizado === 'pack') {
      const resPack = await client.query(
        'SELECT id, ROUND(preco * (100 - desconto_percentagem) / 100.0, 2) AS preco FROM pack WHERE id = $1 AND ativo = true',
        [idItem]
      );
      if (resPack.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }
      packId = resPack.rows[0].id;
      precoUnitario = Number(resPack.rows[0].preco);
    } else {
      await client.query('ROLLBACK');
      return null;
    }

    const total = Number((precoUnitario * qtd).toFixed(2));
    if (total > 999999.99) { await client.query('ROLLBACK'); return null; }

    const resEnc = await client.query(
      `INSERT INTO encomenda (utilizador_id, estado, total)
       VALUES ($1, 'concluida', $2)
       RETURNING *`,
      [idUser, total]
    );

    const encomenda = resEnc.rows[0];

    await client.query(
      `INSERT INTO item_encomenda (encomenda_id, lut_id, pack_id, quantidade, preco_unitario)
       VALUES ($1, $2, $3, $4, $5)`,
      [encomenda.id, lutId, packId, qtd, precoUnitario]
    );

    await client.query('COMMIT');
    return encomenda;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function removerEncomendaUtilizador({ encomendaId, utilizadorId }) {
  const idEnc = Number(encomendaId);
  const idUser = Number(utilizadorId);

  if (!Number.isInteger(idEnc) || idEnc <= 0 || !Number.isInteger(idUser) || idUser <= 0) {
    return null;
  }

  const result = await pool.query(
    `UPDATE encomenda
     SET estado = 'cancelada'
     WHERE id = $1 AND utilizador_id = $2
     RETURNING id, estado`,
    [idEnc, idUser]
  );

  return result.rows[0] || null;
}

module.exports = {
  listarEncomendasPorUtilizador,
  criarEncomendaSimples,
  criarEncomendaProduto,
  removerEncomendaUtilizador
};
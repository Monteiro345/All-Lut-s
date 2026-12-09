const pool = require('./db');

async function getAllActivePacks() {
  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem, ativo
     FROM pack
     WHERE ativo = true
     ORDER BY id DESC`
  );
  return result.rows;
}

async function getAllPacksGestao() {
  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem, ativo
     FROM pack
     ORDER BY id DESC`
  );
  return result.rows;
}

async function getPackById(id) {
  const packId = Number(id);
  if (!Number.isInteger(packId) || packId <= 0) return null;

  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem, ativo
     FROM pack
     WHERE id = $1`,
    [packId]
  );
  return result.rows[0] || null;
}

async function criarPack({
  nome,
  descricao,
  preco,
  descontoPercentagem = 0,
  ativo = true
}) {
  const precoNum = Number(preco);
  const descontoNum = Number(descontoPercentagem || 0);

  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;
  if (!Number.isInteger(descontoNum) || descontoNum < 0 || descontoNum > 90) return null;

  const result = await pool.query(
    `INSERT INTO pack (nome, descricao, preco, desconto_percentagem, ativo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      String(nome).trim(),
      descricao ? String(descricao).trim() : null,
      Number(precoNum.toFixed(2)),
      descontoNum,
      Boolean(ativo)
    ]
  );

  return result.rows[0];
}

async function atualizarPack(id, {
  nome,
  descricao,
  preco,
  descontoPercentagem = 0,
  ativo = true
}) {
  const packId = Number(id);
  const precoNum = Number(preco);
  const descontoNum = Number(descontoPercentagem || 0);

  if (!Number.isInteger(packId) || packId <= 0) return null;
  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;
  if (!Number.isInteger(descontoNum) || descontoNum < 0 || descontoNum > 90) return null;

  const result = await pool.query(
    `UPDATE pack
     SET nome = $1,
         descricao = $2,
         preco = $3,
         desconto_percentagem = $4,
         ativo = $5
     WHERE id = $6
     RETURNING *`,
    [
      String(nome).trim(),
      descricao ? String(descricao).trim() : null,
      Number(precoNum.toFixed(2)),
      descontoNum,
      Boolean(ativo),
      packId
    ]
  );

  return result.rows[0] || null;
}

async function apagarPack(id) {
  const packId = Number(id);
  if (!Number.isInteger(packId) || packId <= 0) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const emEncomenda = await client.query(
      'SELECT 1 FROM item_encomenda WHERE pack_id = $1 LIMIT 1',
      [packId]
    );

    if (emEncomenda.rows.length > 0) {
      const desativado = await client.query(
        'UPDATE pack SET ativo = false WHERE id = $1 RETURNING id, ativo',
        [packId]
      );
      await client.query('COMMIT');
      return { acao: 'desativado', registo: desativado.rows[0] || null };
    }

    await client.query('DELETE FROM pack_lut WHERE pack_id = $1', [packId]);
    const apagado = await client.query(
      'DELETE FROM pack WHERE id = $1 RETURNING id',
      [packId]
    );

    await client.query('COMMIT');
    return { acao: 'apagado', registo: apagado.rows[0] || null };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  getAllActivePacks,
  getAllPacksGestao,
  getPackById,
  criarPack,
  atualizarPack,
  apagarPack
};
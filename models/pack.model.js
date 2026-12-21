const pool = require('./db');

async function getAllActivePacks() {
  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem,
            ROUND(preco * (100 - desconto_percentagem) / 100.0, 2) AS preco_final, ativo
     FROM pack
     WHERE ativo = true
     ORDER BY id DESC`
  );
  return result.rows;
}

async function getAllPacksGestao() {
  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem,
            ROUND(preco * (100 - desconto_percentagem) / 100.0, 2) AS preco_final, ativo
     FROM pack
     ORDER BY id DESC`
  );
  return result.rows;
}

async function getPackById(id) {
  const packId = Number(id);
  if (!Number.isInteger(packId) || packId <= 0) return null;

  const result = await pool.query(
    `SELECT id, nome, descricao, preco, desconto_percentagem,
            ROUND(preco * (100 - desconto_percentagem) / 100.0, 2) AS preco_final, ativo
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
  ativo = true,
  lutIds = []
}) {
  const precoNum = Number(preco);
  const descontoNum = Number(descontoPercentagem || 0);

  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;
  if (!Number.isInteger(descontoNum) || descontoNum < 0 || descontoNum > 90) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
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

  const registo = result.rows[0];
    if (registo) {
      await client.query('DELETE FROM pack_lut WHERE pack_id = $1', [registo.id]);
      for (const id of lutIds) {
        await client.query('INSERT INTO pack_lut (pack_id, lut_id) VALUES ($1, $2)', [registo.id, id]);
      }
    }
    await client.query('COMMIT');
    return registo || null;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
}

async function atualizarPack(id, {
  nome,
  descricao,
  preco,
  descontoPercentagem = 0,
  ativo = true,
  lutIds = []
}) {
  const packId = Number(id);
  const precoNum = Number(preco);
  const descontoNum = Number(descontoPercentagem || 0);

  if (!Number.isInteger(packId) || packId <= 0) return null;
  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;
  if (!Number.isInteger(descontoNum) || descontoNum < 0 || descontoNum > 90) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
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

  const registo = result.rows[0];
    if (registo) {
      await client.query('DELETE FROM pack_lut WHERE pack_id = $1', [registo.id]);
      for (const id of lutIds) {
        await client.query('INSERT INTO pack_lut (pack_id, lut_id) VALUES ($1, $2)', [registo.id, id]);
      }
    }
    await client.query('COMMIT');
    return registo || null;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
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

async function buscarLutsDoPack(id) {
  const result = await pool.query(
    `SELECT l.id, l.nome, l.espaco_cor, l.ativo
     FROM lut l
     INNER JOIN pack_lut pl ON l.id = pl.lut_id
     WHERE pl.pack_id = $1`,
    [id]
  );
  return result.rows;
}

async function buscarAssociacoes(id) {
  const result = await pool.query('SELECT lut_id FROM pack_lut WHERE pack_id = $1', [id]);
  return result.rows.map(function(item) { return item.lut_id; });
}

module.exports = {
  buscarAssociacoes,

  buscarLutsDoPack,
  getAllActivePacks,
  getAllPacksGestao,
  getPackById,
  criarPack,
  atualizarPack,
  apagarPack
};
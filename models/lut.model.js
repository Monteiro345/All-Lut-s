// models/lut.model.js
const pool = require('./db');

async function pesquisarCatalogo({ pesquisa = '', tipo = '' } = {}) {
  const termo = pesquisa.trim();
  const params = [];

  const condicoesLut = ['l.ativo = true'];
  const condicoesPack = ['p.ativo = true'];

  if (termo) {
    params.push(`%${termo}%`);
    const idx = params.length;
    condicoesLut.push(
      `(l.nome ILIKE $${idx} OR l.descricao ILIKE $${idx} OR c.nome ILIKE $${idx})`
    );
    condicoesPack.push(
      `(p.nome ILIKE $${idx} OR p.descricao ILIKE $${idx})`
    );
  }

  const queryLut = `
    SELECT
      l.id,
      l.nome,
      l.descricao,
      l.preco,
      'lut' AS tipo,
      c.nome AS categoria_nome
    FROM lut l
    LEFT JOIN categoria c ON c.id = l.categoria_id
    WHERE ${condicoesLut.join(' AND ')}
  `;

  const queryPack = `
    SELECT
      p.id,
      p.nome,
      p.descricao,
      p.preco,
      'pack' AS tipo,
      'Pack' AS categoria_nome
    FROM pack p
    WHERE ${condicoesPack.join(' AND ')}
  `;

  let sql = '';
  if (tipo === 'lut') {
    sql = `${queryLut} ORDER BY id ASC`;
  } else if (tipo === 'pack') {
    sql = `${queryPack} ORDER BY id ASC`;
  } else {
    sql = `(${queryLut}) UNION ALL (${queryPack}) ORDER BY tipo ASC, id ASC`;
  }

  const result = await pool.query(sql, params);
  return result.rows;
}


async function buscarLutPorId(id) {
  const result = await pool.query(
    `SELECT l.*, 'lut' AS tipo, c.nome AS categoria_nome
     FROM lut l
     LEFT JOIN categoria c ON c.id = l.categoria_id
     WHERE l.id = $1 AND l.ativo = true`,
    [id]
  );
  return result.rows[0] || null;
}

async function getAllActiveLuts() {
  const result = await pool.query(
    'SELECT id, nome, descricao, preco, espaco_cor, perfil_entrada FROM lut WHERE ativo = true ORDER BY id'
  );
  return result.rows;
}

module.exports = {
  pesquisarCatalogo,
  buscarLutPorId,
  getAllActiveLuts
};
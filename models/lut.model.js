// models/lut.model.js
const pool = require('./db');

async function pesquisarCatalogo({ pesquisa = '', tipo = '' }) {
  const termo = pesquisa.trim();
  const filtroTipo = tipo.trim();

  if (filtroTipo === 'pack') {
    let sql = 'SELECT id, nome, descricao, preco, desconto_percentagem FROM pack WHERE ativo = $1';
    const params = [true];
    if (termo !== '') {
      params.push(`%${termo}%`);
      sql += ` AND nome ILIKE $${params.length}`;
    }
    sql += ' ORDER BY id';
    const { rows } = await pool.query(sql, params);
    return rows.map((p) => ({ ...p, tipo: 'pack' }));
  }

  let sql = `
    SELECT l.id, l.nome, l.descricao, l.preco, l.espaco_cor, l.perfil_entrada, l.imagem_preview, c.nome AS categoria_nome
    FROM lut l
    JOIN categoria c ON c.id = l.categoria_id
    WHERE l.ativo = $1
  `;
  const params = [true];

  if (termo !== '') {
    params.push(`%${termo}%`);
    sql += ` AND l.nome ILIKE $${params.length}`;
  }

  sql += ' ORDER BY l.id';
  const { rows } = await pool.query(sql, params);
  return rows.map((l) => ({ ...l, tipo: 'lut' }));
}

async function buscarLutPorId(id) {
  const { rows } = await pool.query(
    `SELECT l.*, c.nome AS categoria_nome
     FROM lut l
     JOIN categoria c ON c.id = l.categoria_id
     WHERE l.id = $1 AND l.ativo = true`,
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  pesquisarCatalogo,
  buscarLutPorId
};
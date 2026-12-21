const pool = require('./db');

async function listarCategorias() {
  const result = await pool.query(
    'SELECT id, nome, descricao FROM categoria ORDER BY nome ASC'
  );
  return result.rows;
}

async function buscarCategoriaPorId(id) {
  const result = await pool.query(
    'SELECT id, nome, descricao FROM categoria WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function criarCategoria({ nome, descricao }) {
  const result = await pool.query(
    'INSERT INTO categoria (nome, descricao) VALUES ($1, $2) RETURNING *',
    [nome, descricao || null]
  );
  return result.rows[0];
}

async function atualizarCategoria(id, { nome, descricao }) {
  const result = await pool.query(
    'UPDATE categoria SET nome = $1, descricao = $2 WHERE id = $3 RETURNING *',
    [nome, descricao || null, id]
  );
  return result.rows[0] || null;
}

async function apagarCategoria(id) {
  await pool.query('DELETE FROM categoria WHERE id = $1', [id]);
}

module.exports = {
  listarCategorias,
  buscarCategoriaPorId,
  criarCategoria,
  atualizarCategoria,
  apagarCategoria
};
const pool = require('./db');

async function buscarPorEmail(email) {
  const result = await pool.query(
    'SELECT id, nome, email, password_hash, papel, data_registo FROM utilizador WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
}

async function buscarPorId(id) {
  const result = await pool.query(
    'SELECT id, nome, email, papel, data_registo FROM utilizador WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function criarUtilizador({ nome, email, passwordHash, papel = 'cliente' }) {
  const result = await pool.query(
    `INSERT INTO utilizador (nome, email, password_hash, papel)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nome, email, papel, data_registo`,
    [nome, email, passwordHash, papel]
  );
  return result.rows[0] || null;
}

async function atualizarPerfil(id, { nome, email }) {
  const result = await pool.query(
    `UPDATE utilizador
     SET nome = $1, email = $2
     WHERE id = $3
     RETURNING id, nome, email, papel, data_registo`,
    [nome, email, id]
  );
  return result.rows[0] || null;
}

module.exports = {
  buscarPorEmail,
  buscarPorId,
  criarUtilizador,
  atualizarPerfil
};
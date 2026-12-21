const pool = require('./db');

async function getAllActiveLuts() {
  const result = await pool.query(
    `SELECT
       l.id,
       l.categoria_id,
       l.nome,
       l.descricao,
       l.preco,
       l.espaco_cor,
       l.perfil_entrada,
       l.imagem_preview,
       l.ativo,
       c.nome AS categoria_nome
     FROM lut l
     LEFT JOIN categoria c ON c.id = l.categoria_id
     WHERE l.ativo = true
     ORDER BY l.id DESC`
  );
  return result.rows;
}

async function getAllLutsGestao() {
  const result = await pool.query(
    `SELECT
       l.id,
       l.categoria_id,
       l.nome,
       l.descricao,
       l.preco,
       l.espaco_cor,
       l.perfil_entrada,
       l.imagem_preview,
       l.ativo,
       c.nome AS categoria_nome
     FROM lut l
     LEFT JOIN categoria c ON c.id = l.categoria_id
     ORDER BY l.id DESC`
  );
  return result.rows;
}

async function getLutById(id) {
  const lutId = Number(id);
  if (!Number.isInteger(lutId) || lutId <= 0) return null;

  const result = await pool.query(
    `SELECT
       l.id,
       l.categoria_id,
       l.nome,
       l.descricao,
       l.preco,
       l.espaco_cor,
       l.perfil_entrada,
       l.imagem_preview,
       l.ativo,
       c.nome AS categoria_nome
     FROM lut l
     LEFT JOIN categoria c ON c.id = l.categoria_id
     WHERE l.id = $1`,
    [lutId]
  );
  return result.rows[0] || null;
}

async function pesquisarCatalogo({ termo = '', categoriaId = '' } = {}) {
  const filtros = ['l.ativo = true'];
  const params = [];

  const termoLimpo = termo ? String(termo).trim() : '';
  if (termoLimpo.length > 0) {
    params.push(`%${termoLimpo}%`);
    const idx = params.length;
    filtros.push(
      `(l.nome ILIKE $${idx} OR COALESCE(l.descricao, '') ILIKE $${idx} OR COALESCE(l.espaco_cor, '') ILIKE $${idx} OR COALESCE(l.perfil_entrada, '') ILIKE $${idx})`
    );
  }

  const catId = Number(categoriaId);
  if (Number.isInteger(catId) && catId > 0) {
    params.push(catId);
    filtros.push(`l.categoria_id = $${params.length}`);
  }

  const result = await pool.query(
    `SELECT
       l.id,
       l.categoria_id,
       l.nome,
       l.descricao,
       l.preco,
       l.espaco_cor,
       l.perfil_entrada,
       l.imagem_preview,
       l.ativo,
       c.nome AS categoria_nome
     FROM lut l
     LEFT JOIN categoria c ON c.id = l.categoria_id
     WHERE ${filtros.join(' AND ')}
     ORDER BY l.id DESC`,
    params
  );

  return result.rows;
}

async function criarLut({
  categoriaId,
  nome,
  descricao,
  preco,
  espacoCor,
  perfilEntrada,
  imagemPreview,
  ativo = true,
  softwareIds = []
}) {
  const catId = Number(categoriaId);
  const precoNum = Number(preco);

  if (!Number.isInteger(catId) || catId <= 0) return null;
  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
    `INSERT INTO lut (
       categoria_id,
       nome,
       descricao,
       preco,
       espaco_cor,
       perfil_entrada,
       imagem_preview,
       ativo
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      catId,
      String(nome).trim(),
      descricao ? String(descricao).trim() : null,
      Number(precoNum.toFixed(2)),
      String(espacoCor || 'Rec.709').trim(),
      String(perfilEntrada || 'Log / Flat').trim(),
      imagemPreview ? String(imagemPreview).trim() : null,
      Boolean(ativo)
    ]
  );

  const registo = result.rows[0];
    if (registo) {
      await client.query('DELETE FROM lut_software WHERE lut_id = $1', [registo.id]);
      for (const id of softwareIds) {
        await client.query('INSERT INTO lut_software (lut_id, software_id) VALUES ($1, $2)', [registo.id, id]);
      }
    }
    await client.query('COMMIT');
    return registo || null;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
}

async function atualizarLut(id, {
  categoriaId,
  nome,
  descricao,
  preco,
  espacoCor,
  perfilEntrada,
  imagemPreview,
  ativo = true,
  softwareIds = []
}) {
  const lutId = Number(id);
  const catId = Number(categoriaId);
  const precoNum = Number(preco);

  if (!Number.isInteger(lutId) || lutId <= 0) return null;
  if (!Number.isInteger(catId) || catId <= 0) return null;
  if (!nome || String(nome).trim().length < 2) return null;
  if (Number.isNaN(precoNum) || precoNum < 0) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
    `UPDATE lut
     SET categoria_id = $1,
         nome = $2,
         descricao = $3,
         preco = $4,
         espaco_cor = $5,
         perfil_entrada = $6,
         imagem_preview = $7,
         ativo = $8
     WHERE id = $9
     RETURNING *`,
    [
      catId,
      String(nome).trim(),
      descricao ? String(descricao).trim() : null,
      Number(precoNum.toFixed(2)),
      String(espacoCor || 'Rec.709').trim(),
      String(perfilEntrada || 'Log / Flat').trim(),
      imagemPreview ? String(imagemPreview).trim() : null,
      Boolean(ativo),
      lutId
    ]
  );

  const registo = result.rows[0];
    if (registo) {
      await client.query('DELETE FROM lut_software WHERE lut_id = $1', [registo.id]);
      for (const id of softwareIds) {
        await client.query('INSERT INTO lut_software (lut_id, software_id) VALUES ($1, $2)', [registo.id, id]);
      }
    }
    await client.query('COMMIT');
    return registo || null;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
}

async function apagarLut(id) {
  const lutId = Number(id);
  if (!Number.isInteger(lutId) || lutId <= 0) return null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const emEncomenda = await client.query(
      'SELECT 1 FROM item_encomenda WHERE lut_id = $1 UNION SELECT 1 FROM pack_lut WHERE lut_id = $1 LIMIT 1',
      [lutId]
    );

    if (emEncomenda.rows.length > 0) {
      const desativada = await client.query(
        'UPDATE lut SET ativo = false WHERE id = $1 RETURNING id, ativo',
        [lutId]
      );
      await client.query('COMMIT');
      return { acao: 'desativada', registo: desativada.rows[0] || null };
    }

    await client.query('DELETE FROM pack_lut WHERE lut_id = $1', [lutId]);
    await client.query('DELETE FROM lut_software WHERE lut_id = $1', [lutId]);

    const apagada = await client.query(
      'DELETE FROM lut WHERE id = $1 RETURNING id',
      [lutId]
    );

    await client.query('COMMIT');
    return { acao: 'apagada', registo: apagada.rows[0] || null };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function buscarAssociacoes(id) {
  const result = await pool.query('SELECT software_id FROM lut_software WHERE lut_id = $1', [id]);
  return result.rows.map(function(item) { return item.software_id; });
}
async function listarSoftware() {
  const result = await pool.query('SELECT id, nome FROM software ORDER BY nome');
  return result.rows;
}
async function buscarSoftwareDaLut(id) {
  const result = await pool.query(
    'SELECT s.nome FROM software s INNER JOIN lut_software ls ON s.id = ls.software_id WHERE ls.lut_id = $1 ORDER BY s.nome', [id]);
  return result.rows;
}

module.exports = {
  buscarAssociacoes,
  listarSoftware, buscarSoftwareDaLut,

  getAllActiveLuts,
  getAllLutsGestao,
  getLutById,
  buscarLutPorId: getLutById,
  pesquisarCatalogo,
  criarLut,
  atualizarLut,
  apagarLut
};
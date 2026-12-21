const { texto, inteiro } = require('../utils/validation');
const categoriaModel = require('../models/categoria.model');

// As categorias são geridas num modal da página de gestão.
// Depois de cada ação voltamos à gestão com o modal aberto e uma mensagem.
function voltar(res, tipo, mensagem) {
  return res.redirect('/gestao?categorias=1&' + tipo + '=' + encodeURIComponent(mensagem));
}

function lerCampos(body) {
  return {
    nome: typeof body.nome === 'string' ? body.nome.trim() : '',
    descricao: typeof body.descricao === 'string' ? body.descricao.trim() : ''
  };
}

const ERRO_CAMPOS = 'Nome: 2 a 80 caracteres. Descrição: até 2000 caracteres.';

async function criar(req, res, next) {
  try {
    const { nome, descricao } = lerCampos(req.body);
    if (!texto(nome, 2, 80) || !texto(descricao, 0, 2000)) return voltar(res, 'erro', ERRO_CAMPOS);

    await categoriaModel.criarCategoria({ nome, descricao });
    return voltar(res, 'sucesso', 'Categoria criada com sucesso');
  } catch (err) {
    if ((err.code || err.cause?.code) === '23505') return voltar(res, 'erro', 'Já existe uma categoria com esse nome.');
    return next(err);
  }
}

async function editar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!inteiro(id, 1, 2147483647)) return voltar(res, 'erro', 'ID inválido');
    const { nome, descricao } = lerCampos(req.body);
    if (!texto(nome, 2, 80) || !texto(descricao, 0, 2000)) return voltar(res, 'erro', ERRO_CAMPOS);

    const atualizada = await categoriaModel.atualizarCategoria(id, { nome, descricao });
    if (!atualizada) return voltar(res, 'erro', 'Categoria não encontrada');
    return voltar(res, 'sucesso', 'Categoria atualizada com sucesso');
  } catch (err) {
    if ((err.code || err.cause?.code) === '23505') return voltar(res, 'erro', 'Já existe uma categoria com esse nome.');
    return next(err);
  }
}

async function apagar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!inteiro(id, 1, 2147483647)) return voltar(res, 'erro', 'ID inválido');
    await categoriaModel.apagarCategoria(id);
    return voltar(res, 'sucesso', 'Categoria removida com sucesso');
  } catch (err) {
    const pgCode = err.code || err.cause?.code;
    if (pgCode === '23503' || pgCode === '23001') {
      return voltar(res, 'erro', 'Não é possível apagar: existem LUTs associadas a esta categoria.');
    }
    return next(err);
  }
}

module.exports = { criar, editar, apagar };

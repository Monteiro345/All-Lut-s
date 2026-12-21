const { texto, inteiro } = require('../utils/validation');
const categoriaModel = require('../models/categoria.model');

async function listar(req, res, next) {
  try {
    const categorias = await categoriaModel.listarCategorias();
    res.render('categorias/index', {
      title: "Gerir Categorias | All Lut's",
      categorias,
      erro: req.query.erro || null,
      sucesso: req.query.sucesso || null
    });
  } catch (err) {
    next(err);
  }
}

function mostrarCriar(req, res) {
  res.render('categorias/form', {
    title: "Nova Categoria | All Lut's",
    categoria: null,
    erro: null
  });
}

async function criar(req, res, next) {
  try {
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const descricao = typeof req.body.descricao === 'string' ? req.body.descricao.trim() : '';

    if (!texto(nome, 2, 80) || !texto(descricao, 0, 2000)) {
      return res.status(400).render('categorias/form', {
        title: "Nova Categoria | All Lut's",
        categoria: { nome, descricao },
        erro: 'Nome: 2 a 80 caracteres. Descrição: até 2000 caracteres.'
      });
    }

    await categoriaModel.criarCategoria({ nome, descricao });
    res.redirect('/categorias?sucesso=Categoria criada com sucesso');
  } catch (err) {
    const pgCode = err.code || err.cause?.code;
    if (pgCode === '23505') {
      return res.status(400).render('categorias/form', {
        title: "Nova Categoria | All Lut's",
        categoria: { nome: req.body.nome, descricao: req.body.descricao },
        erro: 'Já existe uma categoria com esse nome.'
      });
    }
    next(err);
  }
}

async function mostrarEditar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!inteiro(id, 1, 2147483647)) return res.redirect('/categorias?erro=ID invalido');
    const categoria = await categoriaModel.buscarCategoriaPorId(id);
    if (!categoria) return res.redirect('/categorias?erro=Categoria não encontrada');

    res.render('categorias/form', {
      title: "Editar Categoria | All Lut's",
      categoria,
      erro: null
    });
  } catch (err) {
    next(err);
  }
}

async function editar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!inteiro(id, 1, 2147483647)) return res.redirect('/categorias?erro=ID invalido');
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const descricao = typeof req.body.descricao === 'string' ? req.body.descricao.trim() : '';

    if (!texto(nome, 2, 80) || !texto(descricao, 0, 2000)) {
      return res.status(400).render('categorias/form', {
        title: "Editar Categoria | All Lut's",
        categoria: { id, nome, descricao },
        erro: 'Nome: 2 a 80 caracteres. Descrição: até 2000 caracteres.'
      });
    }

    await categoriaModel.atualizarCategoria(id, { nome, descricao });
    res.redirect('/categorias?sucesso=Categoria atualizada com sucesso');
  } catch (err) {
    next(err);
  }
}

async function apagar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!inteiro(id, 1, 2147483647)) return res.redirect('/categorias?erro=ID invalido');
    await categoriaModel.apagarCategoria(id);
    return res.redirect('/categorias?sucesso=Categoria removida com sucesso');
  } catch (err) {
    const pgCode = err.code || err.cause?.code;
    if (pgCode === '23503' || pgCode === '23001') {
      return res.redirect('/categorias?erro=Não é possível apagar: existem LUTs associadas a esta categoria.');
    }
    return next(err);
  }
}

module.exports = { listar, mostrarCriar, criar, mostrarEditar, editar, apagar };
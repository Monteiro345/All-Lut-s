function errorMiddleware(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error(err);
  let status = 500;
  let mensagem = 'Ocorreu um erro interno. Tenta novamente.';
  if (err.status === 400) { status = 400; mensagem = 'Dados inválidos. Verifica os campos do formulário.'; }
  if (err.code === '23505') { status = 409; mensagem = 'Já existe um registo com esses dados.'; }
  if (err.code === '23503' || err.code === '23001') { status = 409; mensagem = 'O registo está associado a outros dados ou a associação não existe.'; }
  if (['23502', '23514', '22P02', '22001', '22003'].includes(err.code)) {
    status = 400; mensagem = 'Os dados não respeitam os limites permitidos.';
  }
  res.status(status).render('erro', { title: 'Erro ' + status, mensagem });
}
module.exports = errorMiddleware;

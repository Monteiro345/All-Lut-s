// middleware/error.middleware.js
function errorMiddleware(err, req, res, next) {
    console.error(err);
    const status = err.status || 500;
    res.status(status).send(err.message || 'Erro interno do servidor');
  }
  
  module.exports = errorMiddleware;
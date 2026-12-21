function texto(valor, minimo, maximo) {
  return typeof valor === 'string' && valor.trim().length >= minimo && valor.trim().length <= maximo;
}
function emailValido(valor) {
  return texto(valor, 3, 160) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}
function inteiro(valor, minimo, maximo) {
  return (typeof valor === 'number' || texto(valor, 1, 30)) && Number.isInteger(Number(valor)) && Number(valor) >= minimo && Number(valor) <= maximo;
}
function precoValido(valor) {
  return texto(valor, 1, 15) && /^\d+(\.\d{1,2})?$/.test(valor) && Number(valor) <= 999999.99;
}
function listaIds(valor) {
  if (valor === undefined) return [];
  const lista = Array.isArray(valor) ? valor : [valor];
  const ids = [];
  for (const item of lista) {
    if (!inteiro(item, 1, 2147483647)) return null;
    if (!ids.includes(Number(item))) ids.push(Number(item));
  }
  return ids;
}
module.exports = { texto, emailValido, inteiro, precoValido, listaIds };

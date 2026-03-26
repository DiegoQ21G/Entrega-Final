function guardarStorage(gastos) {
  localStorage.setItem('gastos', JSON.stringify(gastos));
}

function recuperarStorage() {
  return JSON.parse(localStorage.getItem('gastos')) || [];
}

function modificarStorage(gastos, index, datos) {
  gastos[index].descripcion = datos.descripcion;
  gastos[index].monto = datos.monto;
  gastos[index].categoria = datos.categoria;
  gastos[index].tipo = datos.tipo;
  guardarStorage(gastos);
}

function vaciarStorage() {
  guardarStorage([]);
}
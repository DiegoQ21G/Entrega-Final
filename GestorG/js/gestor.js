let gastos = recuperarStorage();
let indiceEditando = null;

const inputDescripcion = document.getElementById('descripcion');
const inputMonto = document.getElementById('monto');
const inputCategoria = document.getElementById('categoria');
const selectTipo = document.getElementById('tipo');
const btnAgregar = document.getElementById('btnAgregar');
const btnVaciar = document.getElementById('btnVaciar');
const lista = document.getElementById('listaGastos');
const totalSpan = document.getElementById('total');
const filtro = document.getElementById('filtro');
const modal = document.getElementById('modalEditar');
const editDescripcion = document.getElementById('editDescripcion');
const editMonto = document.getElementById('editMonto');
const editCategoria = document.getElementById('editCategoria');
const editTipo = document.getElementById('editTipo');
const btnGuardar = document.getElementById('btnGuardarEdicion');
const btnCancelar = document.getElementById('btnCancelarEdicion');


inputMonto.addEventListener('keydown', (e) => {
  if (e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '-') {
    e.preventDefault();
  }
});
editMonto.addEventListener('keydown', (e) => {
  if (e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '-') {
    e.preventDefault();
  }
});

async function cargarDatosIniciales() {
  if (gastos.length > 0) {
    mostrarGastos();
    return;
  }
  try {
    const respuesta = await fetch('data/movimientos.json');
    const datos = await respuesta.json();
    gastos = datos;
    guardarStorage(gastos);
    mostrarToast('Datos cargados', '#3f7edb');
  } catch (error) {
    mostrarToast('Error al cargar datos', '#f87171');
  } finally {
    mostrarGastos();
  }
}

function mostrarGastos() {
  lista.innerHTML = '';

  const filtroActual = filtro.value;

  const filtrados = gastos.filter((gasto) => {
    if (filtroActual === 'todos') return true;
    return gasto.tipo === filtroActual;
  });


  filtrados.forEach((gasto) => {
    const indexReal = gastos.indexOf(gasto);

    const li = document.createElement('li');
    li.className = gasto.tipo === 'ingreso' ? 'ingreso' : 'gasto';

    const texto = document.createElement('span');
    texto.textContent = `${gasto.descripcion} — ${gasto.categoria}: $${gasto.monto} (${gasto.tipo})`;

    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.className = 'btn-editar';
    btnEditar.addEventListener('click', () => abrirModal(indexReal));

    const btnEliminar = document.createElement('button');
    btnEliminar.textContent = 'Eliminar';
    btnEliminar.className = 'btn-eliminar';
    btnEliminar.addEventListener('click', () => eliminarGasto(indexReal));

    li.appendChild(texto);
    li.appendChild(btnEditar);
    li.appendChild(btnEliminar);
    lista.appendChild(li);
  });

  calcularTotal();
}

function calcularTotal() {
  const total = gastos.reduce((acum, gasto) => {
    return gasto.tipo === 'ingreso' ? acum + gasto.monto : acum - gasto.monto;
  }, 0);
  totalSpan.textContent = total;
  totalSpan.style.color = total >= 0 ? '#16a34a' : '#dc2626';
}

btnAgregar.addEventListener('click', () => {
  const descripcion = inputDescripcion.value.trim();
  const monto = parseFloat(inputMonto.value);
  const categoria = inputCategoria.value.trim();
  const tipo = selectTipo.value;

  if (!descripcion || !categoria || !tipo) {
    mostrarToast('Completá todos los campos', '#f97316');
    return;
  }
  if (isNaN(monto) || monto <= 0) {
    mostrarToast('El monto debe ser un número positivo', '#f97316');
    return;
  }

  gastos.push({ descripcion, monto, categoria, tipo });
  guardarStorage(gastos);
  mostrarGastos();
  mostrarToast('Movimiento agregado', '#16a34a');

  inputDescripcion.value = '';
  inputMonto.value = '';
  inputCategoria.value = '';
  selectTipo.value = '';
});

function eliminarGasto(index) {
  Swal.fire({
    title: '¿Eliminar este movimiento?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#f87171'
  }).then((resultado) => {
    if (resultado.isConfirmed) {
      gastos.splice(index, 1);
      guardarStorage(gastos);
      mostrarGastos();
      mostrarToast('Movimiento eliminado', '#f87171');
    }
  });
}

function abrirModal(index) {
  indiceEditando = index;
  const gasto = gastos[index];
  editDescripcion.value = gasto.descripcion;
  editMonto.value = gasto.monto;
  editCategoria.value = gasto.categoria;
  editTipo.value = gasto.tipo;
  modal.classList.remove('oculto');
}

btnGuardar.addEventListener('click', () => {
  const nuevoMonto = parseFloat(editMonto.value);

  if (!editDescripcion.value.trim() || !editCategoria.value.trim()) {
    mostrarToast('Completá todos los campos', '#f97316');
    return;
  }
  if (isNaN(nuevoMonto) || nuevoMonto <= 0) {
    mostrarToast('El monto debe ser positivo', '#f97316');
    return;
  }

  modificarStorage(gastos, indiceEditando, {
    descripcion: editDescripcion.value.trim(),
    monto: nuevoMonto,
    categoria: editCategoria.value.trim(),
    tipo: editTipo.value
  });
  mostrarGastos();
  modal.classList.add('oculto');
  mostrarToast('Movimiento actualizado', '#3f7edb');
});

btnCancelar.addEventListener('click', () => {
  modal.classList.add('oculto');
});

btnVaciar.addEventListener('click', () => {
  Swal.fire({
    title: '¿Vaciar todos los movimientos?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, vaciar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#f87171'
  }).then((resultado) => {
    if (resultado.isConfirmed) {
      gastos = [];
      vaciarStorage();
      mostrarGastos();
      mostrarToast('Lista vaciada', '#f87171');
    }
  });
});

filtro.addEventListener('change', mostrarGastos);

function mostrarToast(mensaje, color) {
  Toastify({
    text: mensaje,
    duration: 2500,
    gravity: 'top',
    position: 'right',
    style: { background: color }
  }).showToast();
}

cargarDatosIniciales();
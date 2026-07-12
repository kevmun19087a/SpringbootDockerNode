/**
 * Sistema de Gestion de Biblioteca Universitaria
 * Logica del cliente: consume la API REST (via proxy /api/libros)
 * y gestiona el CRUD desde la interfaz grafica.
 */

const URL_API = '/api/libros';

// ---------- Referencias al DOM ----------
const formLibro = document.getElementById('formLibro');
const campoId = document.getElementById('libroId');
const campoTitulo = document.getElementById('titulo');
const campoAutor = document.getElementById('autor');
const campoIsbn = document.getElementById('isbn');
const campoAnio = document.getElementById('anioPublicacion');
const campoCategoria = document.getElementById('categoria');
const campoEjemplares = document.getElementById('ejemplares');
const campoDisponible = document.getElementById('disponible');

const tituloFormulario = document.getElementById('tituloFormulario');
const botonGuardar = document.getElementById('botonGuardar');
const botonCancelar = document.getElementById('botonCancelar');
const mensajeFormulario = document.getElementById('mensajeFormulario');

const cuerpoTabla = document.getElementById('cuerpoTabla');
const estadoCarga = document.getElementById('estadoCarga');
const estadoVacio = document.getElementById('estadoVacio');
const buscador = document.getElementById('buscador');
const botonRecargar = document.getElementById('botonRecargar');

const modal = document.getElementById('modalConfirmacion');
const modalConfirmar = document.getElementById('modalConfirmar');
const modalCancelar = document.getElementById('modalCancelar');

let catalogoCompleto = [];
let idPendienteEliminar = null;

// ---------- Utilidades ----------
function mostrarMensaje(texto, tipo) {
    mensajeFormulario.textContent = texto;
    mensajeFormulario.className = `mensaje mensaje--${tipo}`;
    setTimeout(() => {
        mensajeFormulario.textContent = '';
        mensajeFormulario.className = 'mensaje';
    }, 4000);
}

function limpiarFormulario() {
    formLibro.reset();
    campoId.value = '';
    campoDisponible.checked = true;
    tituloFormulario.textContent = 'Registrar nuevo libro';
    botonGuardar.textContent = 'Guardar libro';
    botonCancelar.hidden = true;
}

function construirPayload() {
    return {
        titulo: campoTitulo.value.trim(),
        autor: campoAutor.value.trim(),
        isbn: campoIsbn.value.trim(),
        categoria: campoCategoria.value,
        anioPublicacion: Number(campoAnio.value),
        ejemplaresDisponibles: Number(campoEjemplares.value),
        disponible: campoDisponible.checked,
    };
}

// ---------- Llamadas a la API ----------
async function obtenerLibros() {
    const respuesta = await fetch(URL_API);
    if (!respuesta.ok) throw new Error('No se pudo obtener el catalogo');
    return respuesta.json();
}

async function crearLibro(payload) {
    const respuesta = await fetch(URL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.mensaje || 'Error al crear el libro');
    return datos;
}

async function actualizarLibro(id, payload) {
    const respuesta = await fetch(`${URL_API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.mensaje || 'Error al actualizar el libro');
    return datos;
}

async function eliminarLibro(id) {
    const respuesta = await fetch(`${URL_API}/${id}`, { method: 'DELETE' });
    if (!respuesta.ok && respuesta.status !== 204) {
        throw new Error('No se pudo eliminar el libro');
    }
}

// ---------- Renderizado ----------
function renderizarTabla(libros) {
    cuerpoTabla.innerHTML = '';

    if (!libros.length) {
        estadoVacio.hidden = false;
        return;
    }
    estadoVacio.hidden = true;

    libros.forEach((libro) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${escaparHtml(libro.titulo)}</td>
            <td>${escaparHtml(libro.autor)}</td>
            <td>${escaparHtml(libro.isbn)}</td>
            <td>${escaparHtml(libro.categoria)}</td>
            <td>${libro.anioPublicacion}</td>
            <td>${libro.ejemplaresDisponibles}</td>
            <td>
                <span class="etiqueta ${libro.disponible ? 'etiqueta--disponible' : 'etiqueta--no-disponible'}">
                    ${libro.disponible ? 'Disponible' : 'No disponible'}
                </span>
            </td>
            <td>
                <button class="boton--icono" data-accion="editar" data-id="${libro.id}" title="Editar">✏️</button>
                <button class="boton--icono" data-accion="eliminar" data-id="${libro.id}" title="Eliminar">🗑️</button>
            </td>
        `;
        cuerpoTabla.appendChild(fila);
    });
}

function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

// ---------- Carga principal ----------
async function cargarCatalogo() {
    estadoCarga.hidden = false;
    estadoVacio.hidden = true;
    cuerpoTabla.innerHTML = '';

    try {
        catalogoCompleto = await obtenerLibros();
        renderizarTabla(catalogoCompleto);
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    } finally {
        estadoCarga.hidden = true;
    }
}

// ---------- Eventos ----------
formLibro.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const payload = construirPayload();
    const id = campoId.value;

    try {
        if (id) {
            await actualizarLibro(id, payload);
            mostrarMensaje('Libro actualizado correctamente.', 'exito');
        } else {
            await crearLibro(payload);
            mostrarMensaje('Libro registrado correctamente.', 'exito');
        }
        limpiarFormulario();
        await cargarCatalogo();
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
});

botonCancelar.addEventListener('click', limpiarFormulario);

botonRecargar.addEventListener('click', cargarCatalogo);

buscador.addEventListener('input', () => {
    const termino = buscador.value.trim().toLowerCase();
    const filtrados = catalogoCompleto.filter((libro) =>
        libro.titulo.toLowerCase().includes(termino) ||
        libro.autor.toLowerCase().includes(termino)
    );
    renderizarTabla(filtrados);
});

cuerpoTabla.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;

    const id = boton.dataset.id;
    const accion = boton.dataset.accion;

    if (accion === 'editar') {
        cargarLibroEnFormulario(id);
    } else if (accion === 'eliminar') {
        idPendienteEliminar = id;
        modal.hidden = false;
    }
});

function cargarLibroEnFormulario(id) {
    const libro = catalogoCompleto.find((l) => String(l.id) === String(id));
    if (!libro) return;

    campoId.value = libro.id;
    campoTitulo.value = libro.titulo;
    campoAutor.value = libro.autor;
    campoIsbn.value = libro.isbn;
    campoAnio.value = libro.anioPublicacion;
    campoCategoria.value = libro.categoria;
    campoEjemplares.value = libro.ejemplaresDisponibles;
    campoDisponible.checked = libro.disponible;

    tituloFormulario.textContent = `Editando: ${libro.titulo}`;
    botonGuardar.textContent = 'Actualizar libro';
    botonCancelar.hidden = false;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

modalCancelar.addEventListener('click', () => {
    modal.hidden = true;
    idPendienteEliminar = null;
});

modalConfirmar.addEventListener('click', async () => {
    if (!idPendienteEliminar) return;
    try {
        await eliminarLibro(idPendienteEliminar);
        mostrarMensaje('Libro eliminado del catalogo.', 'exito');
        await cargarCatalogo();
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    } finally {
        modal.hidden = true;
        idPendienteEliminar = null;
    }
});

// ---------- Inicializacion ----------
document.addEventListener('DOMContentLoaded', cargarCatalogo);

/**
 * Cliente web - Sistema de Gestion de Biblioteca Universitaria
 *
 * Servidor Node.js/Express que:
 *   1) Sirve la interfaz grafica (SPA estatica en /public).
 *   2) Actua como proxy hacia la API REST de Spring Boot,
 *      evitando problemas de CORS y ocultando la URL real
 *      del backend al navegador.
 */

const express = require('express');
const morgan = require('morgan');
const path = require('path');

const app = express();

const PORT = process.env.PORT || 3000;
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';

app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Proxy generico: reenvia cualquier peticion /api/* hacia el backend
 * Spring Boot, preservando metodo, cuerpo y query string.
 */
app.all('/api/*', async (req, res) => {
    const rutaDestino = `${API_BASE_URL}${req.originalUrl}`;

    try {
        const opciones = {
            method: req.method,
            headers: { 'Content-Type': 'application/json' },
        };

        if (!['GET', 'HEAD'].includes(req.method) && req.body && Object.keys(req.body).length) {
            opciones.body = JSON.stringify(req.body);
        }

        const respuestaBackend = await fetch(rutaDestino, opciones);
        const contentType = respuestaBackend.headers.get('content-type') || '';

        if (respuestaBackend.status === 204) {
            return res.status(204).end();
        }

        if (contentType.includes('application/json')) {
            const datos = await respuestaBackend.json();
            return res.status(respuestaBackend.status).json(datos);
        }

        const texto = await respuestaBackend.text();
        return res.status(respuestaBackend.status).send(texto);

    } catch (error) {
        console.error('Error al comunicarse con la API:', error.message);
        return res.status(502).json({
            error: 'No se pudo conectar con el servidor de la API',
            mensaje: error.message,
        });
    }
});

/** Endpoint de salud del propio cliente (usado por Docker healthcheck) */
app.get('/salud', (req, res) => {
    res.status(200).json({ estado: 'UP', servicio: 'cliente-biblioteca' });
});

/** Cualquier otra ruta devuelve la SPA */
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Cliente de Biblioteca Universitaria escuchando en el puerto ${PORT}`);
    console.log(`Conectando peticiones /api/* hacia: ${API_BASE_URL}`);
});

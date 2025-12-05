// routes/suscriptores.js
const express = require('express');
const router = express.Router();
const axios = require('axios');

// URL base del backend
const API_BASE = 'http://localhost:4444'; // ajusta puerto

// MENÚ principal de suscriptores
router.get('/', (req, res) => {
    res.render('suscriptores/menu'); // vista con links a las opciones
});

// FORMULARIO: nuevo suscriptor
router.get('/nuevo', async (req, res) => {
    try {
        // si quieres cargar intereses desde backend:
        const resp = await axios.get(`${API_BASE}/intereses`); // si hiciste ruta para intereses
        const intereses = resp.data || [];

        res.render('suscriptores/nuevo', { intereses });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error cargando intereses' });
    }
});

// POST desde el formulario HTML
// POST desde el formulario HTML
router.post('/nuevo', async (req, res) => {
    try {
        const { nombre, email, fecha_registro } = req.body;

        // Capturar intereses[]
        let intereses = req.body["intereses[]"] || [];

        // Convertir a array si es un valor único
        if (!Array.isArray(intereses)) {
            intereses = [intereses];
        }

        // Convertir a números
        intereses = intereses.map(i => Number(i));

        await axios.post(`${API_BASE}/suscriptores`, {
            nombre,
            email,
            fecha_registro,
            intereses
        });

        res.redirect('/suscriptores/todos');
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error grabando suscriptor' });
    }
});


// CONSULTA: todos
router.get('/todos', async (req, res) => {
    try {
        const resp = await axios.get(`${API_BASE}/suscriptores`);
        const suscriptores = resp.data || [];
        res.render('suscriptores/lista', { titulo: 'Todos los suscriptores', suscriptores });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error cargando suscriptores' });
    }
});

// CONSULTA: por rango de fechas (form + resultado en tabla)
router.get('/rango', async (req, res) => {
    const { desde, hasta } = req.query;

    if (!desde || !hasta) {
        // primera vez: pintar solo el formulario
        return res.render('suscriptores/rango', { suscriptores: null, desde: '', hasta: '' });
    }

    try {
        const resp = await axios.get(`${API_BASE}/suscriptores`, {
            params: { desde, hasta }
        });
        const suscriptores = resp.data || [];
        res.render('suscriptores/rango', { suscriptores, desde, hasta });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error consultando por rango de fechas' });
    }
});

// CONSULTA: por ID
router.get('/detalle/:id', async (req, res) => {
    try {
        const resp = await axios.get(`${API_BASE}/suscriptores/${req.params.id}`);
        const suscriptor = resp.data;
        res.render('suscriptores/detalle', { suscriptor });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error cargando detalle de suscriptor' });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const alertasController = require('../controllers/alertasController');

/**
 * Rutas de Alertas
 */

// GET /api/alertas/resumen - Obtener resumen de todas las alertas
router.get('/resumen', alertasController.obtenerResumen);

// GET /api/alertas/hoy - Obtener pedidos que vencen hoy
router.get('/hoy', alertasController.obtenerVencimientosHoy);

// GET /api/alertas/proximos - Obtener pedidos que vencen en los próximos 5 días
router.get('/proximos', alertasController.obtenerProximosVencimientos);

// GET /api/alertas/vencidos - Obtener pedidos vencidos
router.get('/vencidos', alertasController.obtenerVencidos);

module.exports = router;
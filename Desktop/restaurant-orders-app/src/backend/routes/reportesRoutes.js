const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');

/**
 * Rutas de Reportes
 */

// POST /api/reportes/generar - Generar reportes de Excel
// Body: { fecha: "YYYY-MM-DD", bodega?: "Bodega 1" }
router.post('/generar', reportesController.generar);

// GET /api/reportes/resumen-dia - Obtener resumen del día
// Query params: ?fecha=YYYY-MM-DD
router.get('/resumen-dia', reportesController.obtenerResumenDia);

// GET /api/reportes/estadisticas-bodega - Obtener estadísticas por bodega
// Query params: ?fecha=YYYY-MM-DD
router.get('/estadisticas-bodega', reportesController.obtenerEstadisticasPorBodega);

module.exports = router;
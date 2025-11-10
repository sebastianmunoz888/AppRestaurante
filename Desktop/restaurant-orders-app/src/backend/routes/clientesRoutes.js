const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientesController');

/**
 * Rutas de Clientes
 */

// GET /api/clientes - Obtener todos los clientes
router.get('/', clientesController.obtenerTodos);

// GET /api/clientes/buscar?q=termino - Buscar clientes
router.get('/buscar', clientesController.buscar);

// GET /api/clientes/:id - Obtener cliente por ID
router.get('/:id', clientesController.obtenerPorId);

// GET /api/clientes/:id/historial - Obtener historial de pedidos del cliente
router.get('/:id/historial', clientesController.obtenerHistorial);

// GET /api/clientes/:id/estadisticas - Obtener estadísticas del cliente
router.get('/:id/estadisticas', clientesController.obtenerEstadisticas);

// POST /api/clientes - Crear nuevo cliente
router.post('/', clientesController.crear);

// PUT /api/clientes/:id - Actualizar cliente
router.put('/:id', clientesController.actualizar);

// DELETE /api/clientes/:id - Desactivar cliente
router.delete('/:id', clientesController.desactivar);

module.exports = router;
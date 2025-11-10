const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidosController');

/**
 * Rutas de Pedidos
 */

// GET /api/pedidos - Obtener todos los pedidos (con filtros opcionales)
// Query params: ?fecha=YYYY-MM-DD&bodega=Bodega%201&estado_pago=Pendiente&tipo_pago=Crédito
router.get('/', pedidosController.obtenerTodos);

// GET /api/pedidos/resumen - Obtener resumen del día
// Query params: ?fecha=YYYY-MM-DD
router.get('/resumen', pedidosController.obtenerResumenDia);

// GET /api/pedidos/:id - Obtener pedido por ID
router.get('/:id', pedidosController.obtenerPorId);

// POST /api/pedidos - Crear nuevo pedido
router.post('/', pedidosController.crear);

// PUT /api/pedidos/:id - Actualizar pedido (solo del día actual)
router.put('/:id', pedidosController.actualizar);

// DELETE /api/pedidos/:id - Eliminar pedido
router.delete('/:id', pedidosController.eliminar);

// POST /api/pedidos/:id/registrar-pago - Registrar pago de un pedido a crédito
router.post('/:id/registrar-pago', pedidosController.registrarPago);

module.exports = router;
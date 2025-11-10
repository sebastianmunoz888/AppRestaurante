const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * Rutas de Autenticación
 */

// POST /api/auth/login - Validar login
router.post('/login', authController.login);

// POST /api/auth/cambiar-clave - Cambiar clave de acceso
router.post('/cambiar-clave', authController.cambiarClave);

module.exports = router;
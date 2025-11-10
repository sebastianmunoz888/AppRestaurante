const Configuracion = require('../models/Configuracion');
const { verificarClave, cifrarClave } = require('../services/encryptionService');
const { validarClave } = require('../services/validationService');

/**
 * Controlador de Autenticación
 */

/**
 * Valida el login del usuario
 * @param {Object} req - Request con { clave }
 * @param {Object} res - Response
 */
async function login(req, res) {
  try {
    const { clave } = req.body;

    if (!clave) {
      return res.status(400).json({
        exito: false,
        mensaje: 'La clave es requerida'
      });
    }

    // Obtener clave almacenada
    const claveAlmacenada = Configuracion.obtenerClave();

    if (!claveAlmacenada) {
      return res.status(500).json({
        exito: false,
        mensaje: 'Error en la configuración del sistema'
      });
    }

    // Verificar clave
    const claveValida = await verificarClave(clave, claveAlmacenada);

    if (!claveValida) {
      return res.status(401).json({
        exito: false,
        mensaje: 'Clave incorrecta'
      });
    }

    // Actualizar último acceso
    Configuracion.actualizarUltimoAcceso();

    return res.json({
      exito: true,
      mensaje: 'Acceso concedido'
    });

  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al procesar el login'
    });
  }
}

/**
 * Cambia la clave de acceso
 * @param {Object} req - Request con { claveActual, claveNueva }
 * @param {Object} res - Response
 */
async function cambiarClave(req, res) {
  try {
    const { claveActual, claveNueva } = req.body;

    if (!claveActual || !claveNueva) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Se requieren la clave actual y la nueva clave'
      });
    }

    // Validar nueva clave
    const validacion = validarClave(claveNueva);
    if (!validacion.valido) {
      return res.status(400).json({
        exito: false,
        mensaje: validacion.error
      });
    }

    // Verificar clave actual
    const claveAlmacenada = Configuracion.obtenerClave();
    const claveActualValida = await verificarClave(claveActual, claveAlmacenada);

    if (!claveActualValida) {
      return res.status(401).json({
        exito: false,
        mensaje: 'La clave actual es incorrecta'
      });
    }

    // Cifrar nueva clave
    const nuevaClaveCifrada = await cifrarClave(claveNueva);

    // Actualizar en base de datos
    const actualizado = Configuracion.actualizarClave(nuevaClaveCifrada);

    if (!actualizado) {
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al actualizar la clave'
      });
    }

    return res.json({
      exito: true,
      mensaje: 'Clave actualizada correctamente'
    });

  } catch (error) {
    console.error('Error al cambiar clave:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al cambiar la clave'
    });
  }
}

module.exports = {
  login,
  cambiarClave
};
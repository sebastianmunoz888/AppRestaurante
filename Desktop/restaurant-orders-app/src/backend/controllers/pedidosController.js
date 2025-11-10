const Pedido = require('../models/Pedido');
const { validarPedido } = require('../services/validationService');

/**
 * Controlador de Pedidos
 */

/**
 * Obtiene todos los pedidos con filtros opcionales
 */
function obtenerTodos(req, res) {
  try {
    const filtros = {
      fecha: req.query.fecha,
      bodega: req.query.bodega,
      estado_pago: req.query.estado_pago,
      tipo_pago: req.query.tipo_pago
    };

    const pedidos = Pedido.obtenerTodos(filtros);
    
    return res.json({
      exito: true,
      datos: pedidos
    });
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener pedidos'
    });
  }
}

/**
 * Obtiene un pedido por ID
 */
function obtenerPorId(req, res) {
  try {
    const { id } = req.params;
    const pedido = Pedido.obtenerPorId(parseInt(id));

    if (!pedido) {
      return res.status(404).json({
        exito: false,
        mensaje: 'Pedido no encontrado'
      });
    }

    return res.json({
      exito: true,
      datos: pedido
    });
  } catch (error) {
    console.error('Error al obtener pedido:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener pedido'
    });
  }
}

/**
 * Crea un nuevo pedido
 */
function crear(req, res) {
  try {
    const datos = req.body;

    // Validar datos
    const validacion = validarPedido(datos);
    if (!validacion.valido) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Datos inválidos',
        errores: validacion.errores
      });
    }

    // Crear pedido
    const pedido = Pedido.crear(datos);

    return res.status(201).json({
      exito: true,
      mensaje: 'Pedido creado correctamente',
      datos: pedido
    });
  } catch (error) {
    console.error('Error al crear pedido:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al crear pedido'
    });
  }
}

/**
 * Actualiza un pedido (solo si es del día actual)
 */
function actualizar(req, res) {
  try {
    const { id } = req.params;
    const datos = req.body;

    // Validar datos
    const validacion = validarPedido(datos);
    if (!validacion.valido) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Datos inválidos',
        errores: validacion.errores
      });
    }

    // Actualizar pedido
    const resultado = Pedido.actualizar(parseInt(id), datos);

    if (!resultado.actualizado) {
      return res.status(400).json({
        exito: false,
        mensaje: resultado.mensaje
      });
    }

    return res.json({
      exito: true,
      mensaje: resultado.mensaje
    });
  } catch (error) {
    console.error('Error al actualizar pedido:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al actualizar pedido'
    });
  }
}

/**
 * Elimina un pedido (soft delete)
 */
function eliminar(req, res) {
  try {
    const { id } = req.params;
    const eliminado = Pedido.eliminar(parseInt(id));

    if (!eliminado) {
      return res.status(404).json({
        exito: false,
        mensaje: 'Pedido no encontrado'
      });
    }

    return res.json({
      exito: true,
      mensaje: 'Pedido eliminado correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar pedido:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al eliminar pedido'
    });
  }
}

/**
 * Registra el pago de un pedido a crédito
 */
function registrarPago(req, res) {
  try {
    const { id } = req.params;
    const resultado = Pedido.registrarPago(parseInt(id));

    if (!resultado.registrado) {
      return res.status(400).json({
        exito: false,
        mensaje: resultado.mensaje
      });
    }

    return res.json({
      exito: true,
      mensaje: resultado.mensaje
    });
  } catch (error) {
    console.error('Error al registrar pago:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al registrar pago'
    });
  }
}

/**
 * Obtiene el resumen de ventas del día
 */
function obtenerResumenDia(req, res) {
  try {
    const { fecha } = req.query;

    if (!fecha) {
      return res.status(400).json({
        exito: false,
        mensaje: 'La fecha es requerida'
      });
    }

    const resumen = Pedido.obtenerResumenDia(fecha);

    return res.json({
      exito: true,
      datos: resumen
    });
  } catch (error) {
    console.error('Error al obtener resumen:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener resumen'
    });
  }
}

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  registrarPago,
  obtenerResumenDia
};
const Cliente = require('../models/Cliente');
const { validarCliente } = require('../services/validationService');

/**
 * Controlador de Clientes
 */

/**
 * Obtiene todos los clientes
 */
function obtenerTodos(req, res) {
  try {
    const clientes = Cliente.obtenerTodos();
    return res.json({
      exito: true,
      datos: clientes
    });
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener clientes'
    });
  }
}

/**
 * Obtiene un cliente por ID
 */
function obtenerPorId(req, res) {
  try {
    const { id } = req.params;
    const cliente = Cliente.obtenerPorId(parseInt(id));

    if (!cliente) {
      return res.status(404).json({
        exito: false,
        mensaje: 'Cliente no encontrado'
      });
    }

    return res.json({
      exito: true,
      datos: cliente
    });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener cliente'
    });
  }
}

/**
 * Busca clientes por término
 */
function buscar(req, res) {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.json({
        exito: true,
        datos: []
      });
    }

    const clientes = Cliente.buscar(q);
    return res.json({
      exito: true,
      datos: clientes
    });
  } catch (error) {
    console.error('Error al buscar clientes:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al buscar clientes'
    });
  }
}

/**
 * Crea un nuevo cliente
 */
function crear(req, res) {
  try {
    const datos = req.body;

    // Validar datos
    const validacion = validarCliente(datos);
    if (!validacion.valido) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Datos inválidos',
        errores: validacion.errores
      });
    }

    // Verificar si el teléfono ya existe
    if (Cliente.existeTelefono(datos.telefono)) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Ya existe un cliente con ese teléfono'
      });
    }

    // Crear cliente
    const cliente = Cliente.crear(datos);

    return res.status(201).json({
      exito: true,
      mensaje: 'Cliente creado correctamente',
      datos: cliente
    });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al crear cliente'
    });
  }
}

/**
 * Actualiza un cliente
 */
function actualizar(req, res) {
  try {
    const { id } = req.params;
    const datos = req.body;

    // Validar datos
    const validacion = validarCliente(datos);
    if (!validacion.valido) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Datos inválidos',
        errores: validacion.errores
      });
    }

    // Verificar si el teléfono ya existe (excluyendo el cliente actual)
    if (Cliente.existeTelefono(datos.telefono, parseInt(id))) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Ya existe otro cliente con ese teléfono'
      });
    }

    // Actualizar cliente
    const actualizado = Cliente.actualizar(parseInt(id), datos);

    if (!actualizado) {
      return res.status(404).json({
        exito: false,
        mensaje: 'Cliente no encontrado'
      });
    }

    return res.json({
      exito: true,
      mensaje: 'Cliente actualizado correctamente'
    });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al actualizar cliente'
    });
  }
}

/**
 * Desactiva un cliente
 */
function desactivar(req, res) {
  try {
    const { id } = req.params;
    const desactivado = Cliente.desactivar(parseInt(id));

    if (!desactivado) {
      return res.status(404).json({
        exito: false,
        mensaje: 'Cliente no encontrado'
      });
    }

    return res.json({
      exito: true,
      mensaje: 'Cliente desactivado correctamente'
    });
  } catch (error) {
    console.error('Error al desactivar cliente:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al desactivar cliente'
    });
  }
}

/**
 * Obtiene el historial de pedidos de un cliente
 */
function obtenerHistorial(req, res) {
  try {
    const { id } = req.params;
    const historial = Cliente.obtenerHistorialPedidos(parseInt(id));

    return res.json({
      exito: true,
      datos: historial
    });
  } catch (error) {
    console.error('Error al obtener historial:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener historial'
    });
  }
}

/**
 * Obtiene estadísticas de un cliente
 */
function obtenerEstadisticas(req, res) {
  try {
    const { id } = req.params;
    const estadisticas = Cliente.obtenerEstadisticas(parseInt(id));

    return res.json({
      exito: true,
      datos: estadisticas
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener estadísticas'
    });
  }
}

module.exports = {
  obtenerTodos,
  obtenerPorId,
  buscar,
  crear,
  actualizar,
  desactivar,
  obtenerHistorial,
  obtenerEstadisticas
};
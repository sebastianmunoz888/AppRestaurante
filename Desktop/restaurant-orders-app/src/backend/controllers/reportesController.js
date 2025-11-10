const { generarReportes } = require('../services/excelService');
const Pedido = require('../models/Pedido');

/**
 * Controlador de Reportes
 */

/**
 * Genera reportes de Excel para una fecha y bodega(s)
 */
async function generar(req, res) {
  try {
    const { fecha, bodega } = req.body;

    if (!fecha) {
      return res.status(400).json({
        exito: false,
        mensaje: 'La fecha es requerida'
      });
    }

    // Validar formato de fecha (YYYY-MM-DD)
    const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
    if (!regexFecha.test(fecha)) {
      return res.status(400).json({
        exito: false,
        mensaje: 'Formato de fecha inválido. Use YYYY-MM-DD'
      });
    }

    // Generar reportes
    const resultado = await generarReportes(fecha, bodega || null);

    return res.json({
      exito: true,
      mensaje: 'Reportes generados correctamente',
      datos: resultado.archivos
    });
  } catch (error) {
    console.error('Error al generar reportes:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al generar reportes'
    });
  }
}

/**
 * Obtiene el resumen de un día específico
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
      mensaje: 'Error al obtener resumen del día'
    });
  }
}

/**
 * Obtiene estadísticas por bodega para una fecha
 */
function obtenerEstadisticasPorBodega(req, res) {
  try {
    const { fecha } = req.query;

    if (!fecha) {
      return res.status(400).json({
        exito: false,
        mensaje: 'La fecha es requerida'
      });
    }

    const bodegas = ['Bodega 1', 'Bodega 2', 'Bodega 3'];
    const estadisticas = {};

    bodegas.forEach(bodega => {
      const pedidos = Pedido.obtenerPorFecha(fecha, bodega);
      
      const totalContado = pedidos
        .filter(p => p.tipo_pago === 'Contado')
        .reduce((sum, p) => sum + p.valor_total, 0);
      
      const totalCredito = pedidos
        .filter(p => p.tipo_pago === 'Crédito')
        .reduce((sum, p) => sum + p.valor_total, 0);
      
      estadisticas[bodega] = {
        total_pedidos: pedidos.length,
        total_contado: totalContado,
        total_credito: totalCredito,
        total_general: totalContado + totalCredito
      };
    });

    return res.json({
      exito: true,
      datos: estadisticas
    });
  } catch (error) {
    console.error('Error al obtener estadísticas por bodega:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener estadísticas'
    });
  }
}

module.exports = {
  generar,
  obtenerResumenDia,
  obtenerEstadisticasPorBodega
};
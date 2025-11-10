const db = require('../database/db');
const { getFechaActual, calcularDiasRestantes } = require('../services/dateService');

/**
 * Controlador de Alertas
 */

/**
 * Actualiza el estado de pedidos vencidos
 */
function actualizarPedidosVencidos() {
  try {
    const fechaActual = getFechaActual();
    
    const stmt = db.prepare(`
      UPDATE pedidos
      SET estado_pago = 'Vencido'
      WHERE tipo_pago = 'Crédito'
        AND estado_pago = 'Pendiente'
        AND fecha_vencimiento < ?
        AND eliminado = 0
    `);
    
    stmt.run(fechaActual);
  } catch (error) {
    console.error('Error al actualizar pedidos vencidos:', error);
  }
}

/**
 * Obtiene pedidos que vencen hoy
 */
function obtenerVencimientosHoy(req, res) {
  try {
    // Actualizar estados antes de consultar
    actualizarPedidosVencidos();
    
    const fechaActual = getFechaActual();
    
    const stmt = db.prepare(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono,
        p.descripcion,
        p.valor_total,
        p.fecha_vencimiento,
        p.dias_plazo,
        p.bodega
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.tipo_pago = 'Crédito'
        AND p.estado_pago = 'Pendiente'
        AND p.fecha_vencimiento = ?
        AND p.eliminado = 0
      ORDER BY p.valor_total DESC
    `);
    
    const pedidos = stmt.all(fechaActual);
    
    return res.json({
      exito: true,
      datos: pedidos,
      total: pedidos.length
    });
  } catch (error) {
    console.error('Error al obtener vencimientos de hoy:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener vencimientos'
    });
  }
}

/**
 * Obtiene pedidos que vencen en los próximos 5 días
 */
function obtenerProximosVencimientos(req, res) {
  try {
    // Actualizar estados antes de consultar
    actualizarPedidosVencidos();
    
    const fechaActual = getFechaActual();
    
    const stmt = db.prepare(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono,
        p.descripcion,
        p.valor_total,
        p.fecha_vencimiento,
        p.dias_plazo,
        p.bodega
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.tipo_pago = 'Crédito'
        AND p.estado_pago = 'Pendiente'
        AND p.fecha_vencimiento > ?
        AND p.fecha_vencimiento <= DATE(?, '+5 days')
        AND p.eliminado = 0
      ORDER BY p.fecha_vencimiento ASC, p.valor_total DESC
    `);
    
    const pedidos = stmt.all(fechaActual, fechaActual);
    
    // Agregar días restantes a cada pedido
    const pedidosConDias = pedidos.map(pedido => ({
      ...pedido,
      dias_restantes: calcularDiasRestantes(pedido.fecha_vencimiento)
    }));
    
    return res.json({
      exito: true,
      datos: pedidosConDias,
      total: pedidosConDias.length
    });
  } catch (error) {
    console.error('Error al obtener próximos vencimientos:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener próximos vencimientos'
    });
  }
}

/**
 * Obtiene pedidos vencidos (no pagados después de la fecha de vencimiento)
 */
function obtenerVencidos(req, res) {
  try {
    // Actualizar estados antes de consultar
    actualizarPedidosVencidos();
    
    const stmt = db.prepare(`
      SELECT 
        p.id,
        p.cliente_id,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono,
        p.descripcion,
        p.valor_total,
        p.fecha_vencimiento,
        p.dias_plazo,
        p.bodega
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.tipo_pago = 'Crédito'
        AND p.estado_pago = 'Vencido'
        AND p.eliminado = 0
      ORDER BY p.fecha_vencimiento ASC, p.valor_total DESC
    `);
    
    const pedidos = stmt.all();
    
    // Agregar días de atraso a cada pedido
    const pedidosConAtraso = pedidos.map(pedido => ({
      ...pedido,
      dias_atraso: Math.abs(calcularDiasRestantes(pedido.fecha_vencimiento))
    }));
    
    return res.json({
      exito: true,
      datos: pedidosConAtraso,
      total: pedidosConAtraso.length
    });
  } catch (error) {
    console.error('Error al obtener vencidos:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener vencidos'
    });
  }
}

/**
 * Obtiene el resumen de todas las alertas
 */
function obtenerResumen(req, res) {
  try {
    // Actualizar estados antes de consultar
    actualizarPedidosVencidos();
    
    const fechaActual = getFechaActual();
    
    // Contar vencimientos de hoy
    const stmtHoy = db.prepare(`
      SELECT COUNT(*) as total
      FROM pedidos
      WHERE tipo_pago = 'Crédito'
        AND estado_pago = 'Pendiente'
        AND fecha_vencimiento = ?
        AND eliminado = 0
    `);
    const vencenHoy = stmtHoy.get(fechaActual);
    
    // Contar próximos vencimientos (5 días)
    const stmtProximos = db.prepare(`
      SELECT COUNT(*) as total
      FROM pedidos
      WHERE tipo_pago = 'Crédito'
        AND estado_pago = 'Pendiente'
        AND fecha_vencimiento > ?
        AND fecha_vencimiento <= DATE(?, '+5 days')
        AND eliminado = 0
    `);
    const proximosVencimientos = stmtProximos.get(fechaActual, fechaActual);
    
    // Contar vencidos
    const stmtVencidos = db.prepare(`
      SELECT COUNT(*) as total
      FROM pedidos
      WHERE tipo_pago = 'Crédito'
        AND estado_pago = 'Vencido'
        AND eliminado = 0
    `);
    const vencidos = stmtVencidos.get();
    
    return res.json({
      exito: true,
      datos: {
        vencen_hoy: vencenHoy.total,
        proximos_5_dias: proximosVencimientos.total,
        vencidos: vencidos.total,
        total_alertas: vencenHoy.total + proximosVencimientos.total + vencidos.total
      }
    });
  } catch (error) {
    console.error('Error al obtener resumen de alertas:', error);
    return res.status(500).json({
      exito: false,
      mensaje: 'Error al obtener resumen de alertas'
    });
  }
}

module.exports = {
  obtenerVencimientosHoy,
  obtenerProximosVencimientos,
  obtenerVencidos,
  obtenerResumen
};
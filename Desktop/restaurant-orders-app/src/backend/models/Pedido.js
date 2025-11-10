const db = require('../database/db');
const { getFechaActual, calcularFechaVencimiento, esHoy } = require('../services/dateService');

/**
 * Modelo Pedido - Maneja operaciones CRUD de pedidos
 */

class Pedido {
  /**
   * Obtiene todos los pedidos con información del cliente
   * @param {Object} filtros - Filtros opcionales
   * @returns {Array} Lista de pedidos
   */
  static obtenerTodos(filtros = {}) {
    let query = `
      SELECT 
        p.id,
        p.cliente_id,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono,
        p.fecha_pedido,
        p.descripcion,
        p.valor_total,
        p.tipo_pago,
        p.dias_plazo,
        p.fecha_vencimiento,
        p.estado_pago,
        p.fecha_pago,
        p.bodega
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.eliminado = 0
    `;

    const params = [];

    // Filtro por fecha
    if (filtros.fecha) {
      query += ` AND DATE(p.fecha_pedido) = ?`;
      params.push(filtros.fecha);
    }

    // Filtro por bodega
    if (filtros.bodega) {
      query += ` AND p.bodega = ?`;
      params.push(filtros.bodega);
    }

    // Filtro por estado de pago
    if (filtros.estado_pago) {
      query += ` AND p.estado_pago = ?`;
      params.push(filtros.estado_pago);
    }

    // Filtro por tipo de pago
    if (filtros.tipo_pago) {
      query += ` AND p.tipo_pago = ?`;
      params.push(filtros.tipo_pago);
    }

    query += ` ORDER BY p.fecha_pedido DESC`;

    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  /**
   * Obtiene un pedido por ID
   * @param {number} id - ID del pedido
   * @returns {Object|null} Pedido encontrado o null
   */
  static obtenerPorId(id) {
    const stmt = db.prepare(`
      SELECT 
        p.*,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.id = ? AND p.eliminado = 0
    `);
    return stmt.get(id);
  }

  /**
   * Crea un nuevo pedido
   * @param {Object} datos - Datos del pedido
   * @returns {Object} Pedido creado con su ID
   */
  static crear(datos) {
    let fechaVencimiento = null;
    let estadoPago = 'Pagado'; // Por defecto para contado

    // Si es crédito, calcular fecha de vencimiento
    if (datos.tipo_pago === 'Crédito') {
      const fechaBase = datos.fecha_pedido || getFechaActual();
      fechaVencimiento = calcularFechaVencimiento(fechaBase, datos.dias_plazo);
      estadoPago = 'Pendiente';
    }

    const stmt = db.prepare(`
      INSERT INTO pedidos (
        cliente_id,
        fecha_pedido,
        descripcion,
        valor_total,
        tipo_pago,
        dias_plazo,
        fecha_vencimiento,
        estado_pago,
        bodega
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      datos.cliente_id,
      datos.fecha_pedido || getFechaActual(),
      datos.descripcion,
      datos.valor_total,
      datos.tipo_pago,
      datos.tipo_pago === 'Crédito' ? datos.dias_plazo : null,
      fechaVencimiento,
      estadoPago,
      datos.bodega
    );

    return {
      id: result.lastInsertRowid,
      ...datos,
      fecha_vencimiento: fechaVencimiento,
      estado_pago: estadoPago
    };
  }

  /**
   * Actualiza un pedido (solo si es del día actual)
   * @param {number} id - ID del pedido
   * @param {Object} datos - Nuevos datos del pedido
   * @returns {Object} { actualizado: boolean, mensaje: string }
   */
  static actualizar(id, datos) {
    // Verificar si el pedido es del día actual
    const pedidoActual = this.obtenerPorId(id);
    
    if (!pedidoActual) {
      return { actualizado: false, mensaje: 'Pedido no encontrado' };
    }

    const fechaPedido = pedidoActual.fecha_pedido.split('T')[0];
    if (!esHoy(fechaPedido)) {
      return { actualizado: false, mensaje: 'Solo se pueden editar pedidos del día actual' };
    }

    let fechaVencimiento = null;
    let estadoPago = 'Pagado';

    if (datos.tipo_pago === 'Crédito') {
      fechaVencimiento = calcularFechaVencimiento(fechaPedido, datos.dias_plazo);
      estadoPago = 'Pendiente';
    }

    const stmt = db.prepare(`
      UPDATE pedidos
      SET descripcion = ?,
          valor_total = ?,
          tipo_pago = ?,
          dias_plazo = ?,
          fecha_vencimiento = ?,
          estado_pago = ?,
          bodega = ?
      WHERE id = ? AND eliminado = 0
    `);

    const result = stmt.run(
      datos.descripcion,
      datos.valor_total,
      datos.tipo_pago,
      datos.tipo_pago === 'Crédito' ? datos.dias_plazo : null,
      fechaVencimiento,
      estadoPago,
      datos.bodega,
      id
    );

    return { actualizado: result.changes > 0, mensaje: 'Pedido actualizado correctamente' };
  }

  /**
   * Elimina un pedido (soft delete)
   * @param {number} id - ID del pedido
   * @returns {boolean} True si se eliminó
   */
  static eliminar(id) {
    const stmt = db.prepare(`
      UPDATE pedidos
      SET eliminado = 1,
          fecha_eliminacion = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(id);
    return result.changes > 0;
  }

  /**
   * Registra el pago de un pedido a crédito
   * @param {number} id - ID del pedido
   * @returns {Object} { registrado: boolean, mensaje: string }
   */
  static registrarPago(id) {
    const pedido = this.obtenerPorId(id);

    if (!pedido) {
      return { registrado: false, mensaje: 'Pedido no encontrado' };
    }

    if (pedido.tipo_pago !== 'Crédito') {
      return { registrado: false, mensaje: 'El pedido no es a crédito' };
    }

    if (pedido.estado_pago === 'Pagado') {
      return { registrado: false, mensaje: 'El pedido ya está pagado' };
    }

    const stmt = db.prepare(`
      UPDATE pedidos
      SET estado_pago = 'Pagado',
          fecha_pago = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(id);
    return { 
      registrado: result.changes > 0, 
      mensaje: result.changes > 0 ? 'Pago registrado correctamente' : 'Error al registrar pago'
    };
  }

  /**
   * Obtiene pedidos por fecha para reportes
   * @param {string} fecha - Fecha en formato YYYY-MM-DD
   * @param {string} bodega - Bodega específica (opcional)
   * @returns {Array} Lista de pedidos
   */
  static obtenerPorFecha(fecha, bodega = null) {
    let query = `
      SELECT 
        p.id,
        c.nombre as cliente_nombre,
        c.telefono as cliente_telefono,
        p.descripcion,
        p.valor_total,
        p.tipo_pago,
        p.dias_plazo,
        p.fecha_vencimiento,
        p.estado_pago,
        p.bodega,
        TIME(p.fecha_pedido) as hora
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE DATE(p.fecha_pedido) = ? AND p.eliminado = 0
    `;

    const params = [fecha];

    if (bodega) {
      query += ` AND p.bodega = ?`;
      params.push(bodega);
    }

    query += ` ORDER BY p.tipo_pago, p.fecha_pedido`;

    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  /**
   * Obtiene resumen de ventas por fecha
   * @param {string} fecha - Fecha en formato YYYY-MM-DD
   * @returns {Object} Resumen de ventas
   */
  static obtenerResumenDia(fecha) {
    const stmt = db.prepare(`
      SELECT 
        COUNT(*) as total_pedidos,
        SUM(CASE WHEN tipo_pago = 'Contado' THEN valor_total ELSE 0 END) as total_contado,
        SUM(CASE WHEN tipo_pago = 'Crédito' THEN valor_total ELSE 0 END) as total_credito,
        SUM(valor_total) as total_general,
        COUNT(CASE WHEN eliminado = 1 THEN 1 END) as pedidos_eliminados
      FROM pedidos
      WHERE DATE(fecha_pedido) = ?
    `);

    return stmt.get(fecha);
  }
}

module.exports = Pedido;
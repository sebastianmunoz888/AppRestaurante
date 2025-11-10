const db = require('../database/db');

/**
 * Modelo Cliente - Maneja operaciones CRUD de clientes
 */

class Cliente {
  /**
   * Obtiene todos los clientes activos
   * @returns {Array} Lista de clientes
   */
  static obtenerTodos() {
    const stmt = db.prepare(`
      SELECT id, nombre, telefono, direccion, fecha_registro, activo
      FROM clientes
      WHERE activo = 1
      ORDER BY nombre ASC
    `);
    return stmt.all();
  }

  /**
   * Obtiene un cliente por ID
   * @param {number} id - ID del cliente
   * @returns {Object|null} Cliente encontrado o null
   */
  static obtenerPorId(id) {
    const stmt = db.prepare(`
      SELECT id, nombre, telefono, direccion, fecha_registro, activo
      FROM clientes
      WHERE id = ? AND activo = 1
    `);
    return stmt.get(id);
  }

  /**
   * Busca clientes por nombre o teléfono
   * @param {string} termino - Término de búsqueda
   * @returns {Array} Lista de clientes encontrados
   */
  static buscar(termino) {
    const stmt = db.prepare(`
      SELECT id, nombre, telefono, direccion, fecha_registro
      FROM clientes
      WHERE activo = 1 
        AND (nombre LIKE ? OR telefono LIKE ?)
      ORDER BY nombre ASC
      LIMIT 20
    `);
    const busqueda = `%${termino}%`;
    return stmt.all(busqueda, busqueda);
  }

  /**
   * Verifica si un teléfono ya existe
   * @param {string} telefono - Teléfono a verificar
   * @param {number} excluirId - ID a excluir en la búsqueda (para edición)
   * @returns {boolean} True si existe
   */
  static existeTelefono(telefono, excluirId = null) {
    let stmt;
    let result;
    
    if (excluirId) {
      stmt = db.prepare(`
        SELECT COUNT(*) as count
        FROM clientes
        WHERE telefono = ? AND id != ? AND activo = 1
      `);
      result = stmt.get(telefono, excluirId);
    } else {
      stmt = db.prepare(`
        SELECT COUNT(*) as count
        FROM clientes
        WHERE telefono = ? AND activo = 1
      `);
      result = stmt.get(telefono);
    }
    
    return result.count > 0;
  }

  /**
   * Crea un nuevo cliente
   * @param {Object} datos - Datos del cliente
   * @returns {Object} Cliente creado con su ID
   */
  static crear(datos) {
    const stmt = db.prepare(`
      INSERT INTO clientes (nombre, telefono, direccion)
      VALUES (?, ?, ?)
    `);
    
    const result = stmt.run(
      datos.nombre,
      datos.telefono,
      datos.direccion || null
    );
    
    return {
      id: result.lastInsertRowid,
      ...datos
    };
  }

  /**
   * Actualiza un cliente existente
   * @param {number} id - ID del cliente
   * @param {Object} datos - Nuevos datos del cliente
   * @returns {boolean} True si se actualizó
   */
  static actualizar(id, datos) {
    const stmt = db.prepare(`
      UPDATE clientes
      SET nombre = ?,
          telefono = ?,
          direccion = ?
      WHERE id = ? AND activo = 1
    `);
    
    const result = stmt.run(
      datos.nombre,
      datos.telefono,
      datos.direccion || null,
      id
    );
    
    return result.changes > 0;
  }

  /**
   * Desactiva un cliente (soft delete)
   * @param {number} id - ID del cliente
   * @returns {boolean} True si se desactivó
   */
  static desactivar(id) {
    const stmt = db.prepare(`
      UPDATE clientes
      SET activo = 0
      WHERE id = ?
    `);
    
    const result = stmt.run(id);
    return result.changes > 0;
  }

  /**
   * Obtiene el historial de pedidos de un cliente
   * @param {number} clienteId - ID del cliente
   * @returns {Array} Lista de pedidos
   */
  static obtenerHistorialPedidos(clienteId) {
    const stmt = db.prepare(`
      SELECT 
        p.id,
        p.fecha_pedido,
        p.descripcion,
        p.valor_total,
        p.tipo_pago,
        p.estado_pago,
        p.bodega
      FROM pedidos p
      WHERE p.cliente_id = ? AND p.eliminado = 0
      ORDER BY p.fecha_pedido DESC
    `);
    
    return stmt.all(clienteId);
  }

  /**
   * Obtiene estadísticas de un cliente
   * @param {number} clienteId - ID del cliente
   * @returns {Object} Estadísticas del cliente
   */
  static obtenerEstadisticas(clienteId) {
    const stmt = db.prepare(`
      SELECT 
        COUNT(*) as total_pedidos,
        SUM(valor_total) as total_comprado,
        SUM(CASE WHEN estado_pago = 'Pendiente' AND tipo_pago = 'Crédito' THEN valor_total ELSE 0 END) as deuda_pendiente
      FROM pedidos
      WHERE cliente_id = ? AND eliminado = 0
    `);
    
    return stmt.get(clienteId);
  }
}

module.exports = Cliente;
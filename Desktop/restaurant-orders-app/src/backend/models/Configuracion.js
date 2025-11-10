const db = require('../database/db');

/**
 * Modelo Configuracion - Maneja la configuración de la aplicación
 */

class Configuracion {
  /**
   * Obtiene la configuración actual
   * @returns {Object|null} Configuración
   */
  static obtener() {
    const stmt = db.prepare(`
      SELECT id, clave, ultimo_acceso
      FROM configuracion
      WHERE id = 1
    `);
    return stmt.get();
  }

  /**
   * Obtiene solo la clave cifrada
   * @returns {string} Clave cifrada
   */
  static obtenerClave() {
    const stmt = db.prepare(`
      SELECT clave
      FROM configuracion
      WHERE id = 1
    `);
    const result = stmt.get();
    return result ? result.clave : null;
  }

  /**
   * Actualiza la clave de acceso
   * @param {string} nuevaClaveCifrada - Nueva clave ya cifrada
   * @returns {boolean} True si se actualizó
   */
  static actualizarClave(nuevaClaveCifrada) {
    const stmt = db.prepare(`
      UPDATE configuracion
      SET clave = ?
      WHERE id = 1
    `);
    const result = stmt.run(nuevaClaveCifrada);
    return result.changes > 0;
  }

  /**
   * Actualiza la fecha de último acceso
   * @returns {boolean} True si se actualizó
   */
  static actualizarUltimoAcceso() {
    const stmt = db.prepare(`
      UPDATE configuracion
      SET ultimo_acceso = CURRENT_TIMESTAMP
      WHERE id = 1
    `);
    const result = stmt.run();
    return result.changes > 0;
  }
}

module.exports = Configuracion;
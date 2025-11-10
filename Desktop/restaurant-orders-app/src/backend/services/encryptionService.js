const bcrypt = require('bcrypt');

/**
 * Servicio para cifrado y validación de claves
 */

const SALT_ROUNDS = 10;

/**
 * Cifra una clave usando bcrypt
 * @param {string} clave - Clave en texto plano
 * @returns {Promise<string>} Clave cifrada
 */
async function cifrarClave(clave) {
  try {
    const hash = await bcrypt.hash(clave, SALT_ROUNDS);
    return hash;
  } catch (error) {
    throw new Error('Error al cifrar la clave');
  }
}

/**
 * Verifica una clave contra su hash
 * @param {string} clave - Clave en texto plano
 * @param {string} hash - Hash almacenado
 * @returns {Promise<boolean>} True si la clave coincide
 */
async function verificarClave(clave, hash) {
  try {
    const coincide = await bcrypt.compare(clave, hash);
    return coincide;
  } catch (error) {
    throw new Error('Error al verificar la clave');
  }
}

module.exports = {
  cifrarClave,
  verificarClave
};
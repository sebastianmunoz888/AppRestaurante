/**
 * Servicio para manejo de fechas
 */

/**
 * Obtiene la fecha actual en formato YYYY-MM-DD
 * @returns {string} Fecha actual
 */
function getFechaActual() {
  const fecha = new Date();
  return fecha.toISOString().split('T')[0];
}

/**
 * Obtiene la fecha y hora actual en formato ISO
 * @returns {string} Fecha y hora actual
 */
function getFechaHoraActual() {
  return new Date().toISOString();
}

/**
 * Calcula la fecha de vencimiento sumando días a una fecha base
 * @param {string} fechaBase - Fecha base en formato YYYY-MM-DD
 * @param {number} dias - Días a sumar
 * @returns {string} Fecha de vencimiento
 */
function calcularFechaVencimiento(fechaBase, dias) {
  const fecha = new Date(fechaBase);
  fecha.setDate(fecha.getDate() + dias);
  return fecha.toISOString().split('T')[0];
}

/**
 * Calcula los días entre dos fechas
 * @param {string} fecha1 - Fecha en formato YYYY-MM-DD
 * @param {string} fecha2 - Fecha en formato YYYY-MM-DD
 * @returns {number} Días de diferencia
 */
function calcularDiasEntre(fecha1, fecha2) {
  const f1 = new Date(fecha1);
  const f2 = new Date(fecha2);
  const diferencia = f2 - f1;
  return Math.floor(diferencia / (1000 * 60 * 60 * 24));
}

/**
 * Calcula los días restantes hasta una fecha
 * @param {string} fechaVencimiento - Fecha de vencimiento
 * @returns {number} Días restantes (negativo si ya venció)
 */
function calcularDiasRestantes(fechaVencimiento) {
  const hoy = getFechaActual();
  return calcularDiasEntre(hoy, fechaVencimiento);
}

/**
 * Verifica si una fecha es hoy
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {boolean} True si es hoy
 */
function esHoy(fecha) {
  return fecha === getFechaActual();
}

/**
 * Formatea una fecha a formato legible
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {string} Fecha formateada (DD/MM/YYYY)
 */
function formatearFecha(fecha) {
  if (!fecha) return '';
  const [year, month, day] = fecha.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Formatea una fecha y hora a formato legible
 * @param {string} fechaHora - Fecha en formato ISO
 * @returns {string} Fecha y hora formateada
 */
function formatearFechaHora(fechaHora) {
  if (!fechaHora) return '';
  const fecha = new Date(fechaHora);
  return fecha.toLocaleString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

module.exports = {
  getFechaActual,
  getFechaHoraActual,
  calcularFechaVencimiento,
  calcularDiasEntre,
  calcularDiasRestantes,
  esHoy,
  formatearFecha,
  formatearFechaHora
};
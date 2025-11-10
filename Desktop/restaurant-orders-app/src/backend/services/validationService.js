/**
 * Servicio de validaciones de negocio
 */

/**
 * Valida que un texto no esté vacío
 * @param {string} texto - Texto a validar
 * @param {string} nombreCampo - Nombre del campo para el mensaje de error
 * @returns {Object} { valido: boolean, error: string }
 */
function validarTextoRequerido(texto, nombreCampo) {
  if (!texto || texto.trim().length === 0) {
    return {
      valido: false,
      error: `${nombreCampo} es requerido`
    };
  }
  return { valido: true, error: null };
}

/**
 * Valida que un número sea positivo
 * @param {number} numero - Número a validar
 * @param {string} nombreCampo - Nombre del campo
 * @returns {Object} { valido: boolean, error: string }
 */
function validarNumeroPositivo(numero, nombreCampo) {
  if (isNaN(numero) || numero <= 0) {
    return {
      valido: false,
      error: `${nombreCampo} debe ser un número mayor a 0`
    };
  }
  return { valido: true, error: null };
}

/**
 * Valida un número de teléfono
 * @param {string} telefono - Teléfono a validar
 * @returns {Object} { valido: boolean, error: string }
 */
function validarTelefono(telefono) {
  if (!telefono || telefono.trim().length < 7) {
    return {
      valido: false,
      error: 'Teléfono debe tener al menos 7 dígitos'
    };
  }
  return { valido: true, error: null };
}

/**
 * Valida datos de un cliente
 * @param {Object} cliente - Datos del cliente
 * @returns {Object} { valido: boolean, errores: Array }
 */
function validarCliente(cliente) {
  const errores = [];

  const validacionNombre = validarTextoRequerido(cliente.nombre, 'Nombre');
  if (!validacionNombre.valido) {
    errores.push(validacionNombre.error);
  }

  const validacionTelefono = validarTelefono(cliente.telefono);
  if (!validacionTelefono.valido) {
    errores.push(validacionTelefono.error);
  }

  return {
    valido: errores.length === 0,
    errores
  };
}

/**
 * Valida datos de un pedido
 * @param {Object} pedido - Datos del pedido
 * @returns {Object} { valido: boolean, errores: Array }
 */
function validarPedido(pedido) {
  const errores = [];

  // Validar cliente_id
  if (!pedido.cliente_id || pedido.cliente_id <= 0) {
    errores.push('Debe seleccionar un cliente');
  }

  // Validar descripción
  const validacionDescripcion = validarTextoRequerido(pedido.descripcion, 'Descripción');
  if (!validacionDescripcion.valido) {
    errores.push(validacionDescripcion.error);
  }

  // Validar valor total
  const validacionValor = validarNumeroPositivo(pedido.valor_total, 'Valor total');
  if (!validacionValor.valido) {
    errores.push(validacionValor.error);
  }

  // Validar tipo de pago
  if (!pedido.tipo_pago || !['Contado', 'Crédito'].includes(pedido.tipo_pago)) {
    errores.push('Tipo de pago debe ser Contado o Crédito');
  }

  // Validar bodega
  if (!pedido.bodega || !['Bodega 1', 'Bodega 2', 'Bodega 3'].includes(pedido.bodega)) {
    errores.push('Debe seleccionar una bodega válida');
  }

  // Si es crédito, validar días de plazo
  if (pedido.tipo_pago === 'Crédito') {
    const validacionDias = validarNumeroPositivo(pedido.dias_plazo, 'Días de plazo');
    if (!validacionDias.valido) {
      errores.push(validacionDias.error);
    }
  }

  return {
    valido: errores.length === 0,
    errores
  };
}

/**
 * Valida que una clave cumpla requisitos mínimos
 * @param {string} clave - Clave a validar
 * @returns {Object} { valido: boolean, error: string }
 */
function validarClave(clave) {
  if (!clave || clave.length < 6) {
    return {
      valido: false,
      error: 'La clave debe tener al menos 6 caracteres'
    };
  }
  return { valido: true, error: null };
}

module.exports = {
  validarTextoRequerido,
  validarNumeroPositivo,
  validarTelefono,
  validarCliente,
  validarPedido,
  validarClave
};
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');
const { formatearFecha } = require('./dateService');

/**
 * Servicio para generación de archivos Excel
 */

/**
 * Asegura que existe el directorio de reportes
 */
function asegurarDirectorioReportes() {
  const reportesPath = path.join(__dirname, '..', '..', '..', 'data', 'reportes');
  if (!fs.existsSync(reportesPath)) {
    fs.mkdirSync(reportesPath, { recursive: true });
  }
  return reportesPath;
}

/**
 * Aplica estilos al encabezado de una hoja
 */
function aplicarEstilosEncabezado(worksheet) {
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 20;
}

/**
 * Ajusta el ancho de las columnas automáticamente
 */
function ajustarAnchoColumnas(worksheet) {
  worksheet.columns.forEach(column => {
    let maxLength = 0;
    column.eachCell({ includeEmpty: true }, cell => {
      const columnLength = cell.value ? cell.value.toString().length : 10;
      if (columnLength > maxLength) {
        maxLength = columnLength;
      }
    });
    column.width = maxLength < 10 ? 10 : maxLength + 2;
  });
}

/**
 * Crea la hoja de pedidos de contado
 */
function crearHojaContado(workbook, pedidosContado) {
  const worksheet = workbook.addWorksheet('Pedidos Contado');
  
  // Definir columnas
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Cliente', key: 'cliente', width: 25 },
    { header: 'Teléfono', key: 'telefono', width: 15 },
    { header: 'Descripción', key: 'descripcion', width: 40 },
    { header: 'Valor', key: 'valor', width: 15 },
    { header: 'Hora', key: 'hora', width: 10 }
  ];
  
  // Aplicar estilos al encabezado
  aplicarEstilosEncabezado(worksheet);
  
  // Agregar datos
  pedidosContado.forEach(pedido => {
    worksheet.addRow({
      id: pedido.id,
      cliente: pedido.cliente_nombre,
      telefono: pedido.cliente_telefono,
      descripcion: pedido.descripcion,
      valor: pedido.valor_total,
      hora: pedido.hora
    });
  });
  
  // Formatear columna de valor como moneda
  worksheet.getColumn('valor').numFmt = '"$"#,##0.00';
  
  // Ajustar anchos
  ajustarAnchoColumnas(worksheet);
  
  return worksheet;
}

/**
 * Crea la hoja de pedidos a crédito
 */
function crearHojaCredito(workbook, pedidosCredito) {
  const worksheet = workbook.addWorksheet('Pedidos Crédito');
  
  // Definir columnas
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Cliente', key: 'cliente', width: 25 },
    { header: 'Descripción', key: 'descripcion', width: 40 },
    { header: 'Valor', key: 'valor', width: 15 },
    { header: 'Días Plazo', key: 'dias_plazo', width: 12 },
    { header: 'Vencimiento', key: 'vencimiento', width: 15 },
    { header: 'Estado', key: 'estado', width: 12 }
  ];
  
  // Aplicar estilos al encabezado
  aplicarEstilosEncabezado(worksheet);
  
  // Agregar datos
  pedidosCredito.forEach(pedido => {
    const row = worksheet.addRow({
      id: pedido.id,
      cliente: pedido.cliente_nombre,
      descripcion: pedido.descripcion,
      valor: pedido.valor_total,
      dias_plazo: pedido.dias_plazo,
      vencimiento: formatearFecha(pedido.fecha_vencimiento),
      estado: pedido.estado_pago
    });
    
    // Colorear según el estado
    if (pedido.estado_pago === 'Vencido') {
      row.getCell('estado').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFF0000' }
      };
      row.getCell('estado').font = { color: { argb: 'FFFFFFFF' } };
    } else if (pedido.estado_pago === 'Pagado') {
      row.getCell('estado').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF00B050' }
      };
      row.getCell('estado').font = { color: { argb: 'FFFFFFFF' } };
    }
  });
  
  // Formatear columna de valor como moneda
  worksheet.getColumn('valor').numFmt = '"$"#,##0.00';
  
  // Ajustar anchos
  ajustarAnchoColumnas(worksheet);
  
  return worksheet;
}

/**
 * Crea la hoja de resumen
 */
function crearHojaResumen(workbook, resumen, fecha) {
  const worksheet = workbook.addWorksheet('Resumen');
  
  // Título
  worksheet.mergeCells('A1:B1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = `RESUMEN DEL DÍA - ${formatearFecha(fecha)}`;
  titleCell.font = { bold: true, size: 14 };
  titleCell.alignment = { horizontal: 'center' };
  
  // Espacio
  worksheet.addRow([]);
  
  // Datos del resumen
  worksheet.addRow(['Total Ventas Contado:', resumen.total_contado || 0]);
  worksheet.addRow(['Total Ventas Crédito:', resumen.total_credito || 0]);
  worksheet.addRow(['Total General:', resumen.total_general || 0]);
  worksheet.addRow([]);
  worksheet.addRow(['Cantidad de Pedidos:', resumen.total_pedidos || 0]);
  worksheet.addRow(['Pedidos Eliminados:', resumen.pedidos_eliminados || 0]);
  
  // Formatear valores como moneda
  worksheet.getCell('B3').numFmt = '"$"#,##0.00';
  worksheet.getCell('B4').numFmt = '"$"#,##0.00';
  worksheet.getCell('B5').numFmt = '"$"#,##0.00';
  
  // Aplicar negrita a las etiquetas
  worksheet.getColumn('A').font = { bold: true };
  
  // Ajustar anchos
  worksheet.getColumn('A').width = 25;
  worksheet.getColumn('B').width = 20;
  
  return worksheet;
}

/**
 * Genera un archivo Excel para una bodega específica
 */
async function generarReporteBodega(fecha, bodega, pedidos, resumen) {
  try {
    const workbook = new ExcelJS.Workbook();
    
    // Metadatos
    workbook.creator = 'Sistema de Pedidos';
    workbook.created = new Date();
    
    // Separar pedidos por tipo
    const pedidosContado = pedidos.filter(p => p.tipo_pago === 'Contado');
    const pedidosCredito = pedidos.filter(p => p.tipo_pago === 'Crédito');
    
    // Crear hojas
    crearHojaContado(workbook, pedidosContado);
    crearHojaCredito(workbook, pedidosCredito);
    crearHojaResumen(workbook, resumen, fecha);
    
    // Guardar archivo
    const reportesPath = asegurarDirectorioReportes();
    const nombreArchivo = `${bodega.replace(' ', '_')}_${fecha}.xlsx`;
    const rutaArchivo = path.join(reportesPath, nombreArchivo);
    
    await workbook.xlsx.writeFile(rutaArchivo);
    
    return {
      exito: true,
      ruta: rutaArchivo,
      nombre: nombreArchivo
    };
  } catch (error) {
    console.error(`Error al generar reporte de ${bodega}:`, error);
    throw error;
  }
}

/**
 * Genera reportes para todas las bodegas o una específica
 */
async function generarReportes(fecha, bodegaEspecifica = null) {
  try {
    const bodegas = bodegaEspecifica ? [bodegaEspecifica] : ['Bodega 1', 'Bodega 2', 'Bodega 3'];
    const resultados = [];
    
    const Pedido = require('../models/Pedido');
    
    for (const bodega of bodegas) {
      // Obtener pedidos de la bodega
      const pedidos = Pedido.obtenerPorFecha(fecha, bodega);
      
      // Calcular resumen para esta bodega
      const totalContado = pedidos
        .filter(p => p.tipo_pago === 'Contado')
        .reduce((sum, p) => sum + p.valor_total, 0);
      
      const totalCredito = pedidos
        .filter(p => p.tipo_pago === 'Crédito')
        .reduce((sum, p) => sum + p.valor_total, 0);
      
      const resumen = {
        total_contado: totalContado,
        total_credito: totalCredito,
        total_general: totalContado + totalCredito,
        total_pedidos: pedidos.length,
        pedidos_eliminados: 0 // Los eliminados no aparecen en la consulta
      };
      
      // Generar Excel
      const resultado = await generarReporteBodega(fecha, bodega, pedidos, resumen);
      resultados.push(resultado);
    }
    
    return {
      exito: true,
      archivos: resultados
    };
  } catch (error) {
    console.error('Error al generar reportes:', error);
    throw error;
  }
}

module.exports = {
  generarReportes,
  generarReporteBodega
};
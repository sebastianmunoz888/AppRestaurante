const express = require('express');
const cors = require('cors');
const initializeDatabase = require('./database/init');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const clientesRoutes = require('./routes/clientesRoutes');
const pedidosRoutes = require('./routes/pedidosRoutes');
const alertasRoutes = require('./routes/alertasRoutes');
const reportesRoutes = require('./routes/reportesRoutes');

/**
 * Servidor Express para el backend
 */

function startBackendServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Middleware de logging
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Inicializar base de datos
  try {
    initializeDatabase();
    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar base de datos:', error);
    process.exit(1);
  }

  // Rutas de la API
  app.use('/api/auth', authRoutes);
  app.use('/api/clientes', clientesRoutes);
  app.use('/api/pedidos', pedidosRoutes);
  app.use('/api/alertas', alertasRoutes);
  app.use('/api/reportes', reportesRoutes);

  // Ruta de prueba
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'OK',
      message: 'API funcionando correctamente',
      timestamp: new Date().toISOString()
    });
  });

  // Manejo de rutas no encontradas
  app.use((req, res) => {
    res.status(404).json({
      exito: false,
      mensaje: 'Ruta no encontrada'
    });
  });

  // Manejo de errores
  app.use((err, req, res, next) => {
    console.error('Error en el servidor:', err);
    res.status(500).json({
      exito: false,
      mensaje: 'Error interno del servidor'
    });
  });

  // Iniciar servidor
  const server = app.listen(PORT, () => {
    console.log(`Servidor backend ejecutándose en http://localhost:${PORT}`);
  });

  return server;
}

module.exports = startBackendServer;
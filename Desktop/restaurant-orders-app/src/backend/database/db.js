const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Determinar ruta de la base de datos
const appDataPath = path.join(__dirname, '..', '..', '..', 'data');
const dbPath = path.join(appDataPath, 'database.db');

// Crear directorio data si no existe
if (!fs.existsSync(appDataPath)) {
  fs.mkdirSync(appDataPath, { recursive: true });
}

// Crear conexión a la base de datos
const db = new Database(dbPath, {
  verbose: console.log // Mostrar queries en desarrollo
});

// Habilitar claves foráneas
db.pragma('foreign_keys = ON');

// Configurar para mejor rendimiento
db.pragma('journal_mode = WAL');

console.log(`Base de datos conectada en: ${dbPath}`);

module.exports = db;
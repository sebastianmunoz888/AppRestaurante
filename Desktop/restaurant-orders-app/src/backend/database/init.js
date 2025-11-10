const db = require('./db');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

function initializeDatabase() {
  try {
    console.log('Inicializando base de datos...');

    // Leer el esquema SQL
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Ejecutar el esquema
    db.exec(schema);

    // Verificar si existe la configuración inicial
    const config = db.prepare('SELECT * FROM configuracion WHERE id = 1').get();
    
    if (!config) {
      // Crear hash de la clave por defecto "123456"
      const hashedPassword = bcrypt.hashSync('123456', 10);
      
      // Insertar configuración inicial
      db.prepare('INSERT INTO configuracion (id, clave) VALUES (?, ?)').run(1, hashedPassword);
      console.log('Configuración inicial creada con clave: 123456');
    }

    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    throw error;
  }
}

module.exports = initializeDatabase;
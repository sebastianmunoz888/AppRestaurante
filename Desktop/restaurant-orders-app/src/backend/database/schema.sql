-- Tabla de configuración
CREATE TABLE IF NOT EXISTS configuracion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clave TEXT NOT NULL,
    ultimo_acceso DATETIME,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    telefono TEXT NOT NULL,
    direccion TEXT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    activo INTEGER DEFAULT 1,
    UNIQUE(telefono)
);

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    fecha_pedido DATETIME DEFAULT CURRENT_TIMESTAMP,
    descripcion TEXT NOT NULL,
    valor_total REAL NOT NULL,
    tipo_pago TEXT NOT NULL CHECK(tipo_pago IN ('Contado', 'Crédito')),
    dias_plazo INTEGER,
    fecha_vencimiento DATE,
    estado_pago TEXT DEFAULT 'Pendiente' CHECK(estado_pago IN ('Pendiente', 'Pagado', 'Vencido')),
    fecha_pago DATETIME,
    bodega TEXT NOT NULL CHECK(bodega IN ('Bodega 1', 'Bodega 2', 'Bodega 3')),
    eliminado INTEGER DEFAULT 0,
    fecha_eliminacion DATETIME,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre);
CREATE INDEX IF NOT EXISTS idx_clientes_telefono ON clientes(telefono);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente ON pedidos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha ON pedidos(fecha_pedido);
CREATE INDEX IF NOT EXISTS idx_pedidos_bodega ON pedidos(bodega);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado_pago);
CREATE INDEX IF NOT EXISTS idx_pedidos_vencimiento ON pedidos(fecha_vencimiento);
CREATE INDEX IF NOT EXISTS idx_pedidos_eliminado ON pedidos(eliminado);

-- Insertar configuración inicial con clave por defecto
INSERT OR IGNORE INTO configuracion (id, clave) 
VALUES (1, '$2b$10$XqKZvKZ8mX8yYqKZvKZ8mO8yYqKZvKZ8mO8yYqKZvKZ8mO8yYqKZv');
-- Clave hasheada de "123456"
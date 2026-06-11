-- ============================================================================
-- SETUP DE BASE DE DATOS UNINEXO
-- ============================================================================
-- Ejecutar este script después de crear la base de datos:
-- psql -U postgres -d uninexo_db -f setup_database.sql

-- =============================================================================
-- 1. CREAR BASE DE DATOS (ejecutar como superusuario)
-- =============================================================================
-- CREATE DATABASE uninexo_db;

-- =============================================================================
-- 1. INSTITUCIONES
-- =============================================================================
CREATE TABLE IF NOT EXISTS instituciones (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    dominio_autorizado VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO instituciones (nombre, dominio_autorizado) VALUES ('Pontificia Universidad Católica de Valparaíso', 'pucv.cl');
INSERT INTO instituciones (nombre, dominio_autorizado) VALUES ('Universidad Técnica Federico Santa María', 'usm.cl');
INSERT INTO instituciones (nombre, dominio_autorizado) VALUES ('Universidad de Valparaíso', 'uv.cl');

-- =============================================================================
-- 2. USUARIOS
-- =============================================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    institucion_id INT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    carrera VARCHAR(100) NOT NULL,
    pais VARCHAR(50) DEFAULT 'Chile',
    fecha_nacimiento DATE,
    rating_avg NUMERIC(2,1) DEFAULT 0.0,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_institucion FOREIGN KEY (institucion_id) REFERENCES instituciones(id)
);

-- =============================================================================
-- 3. EMAIL_VERIFICADOS
-- =============================================================================
CREATE TABLE IF NOT EXISTS email_verificados (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    token_verificacion VARCHAR(255) NOT NULL,
    verificado BOOLEAN DEFAULT false,
    fecha_emision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP NOT NULL,
    CONSTRAINT fk_verificacion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =============================================================================
-- 4. PUBLICACIONES
-- =============================================================================
CREATE TABLE IF NOT EXISTS publicaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('freelance', 'marketplace')),
    fecha_publicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'activa' CHECK (estado IN ('activa', 'inactiva')),
    CONSTRAINT fk_publicacion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =============================================================================
-- 5. SERVICIOS_FREELANCE
-- =============================================================================
CREATE TABLE IF NOT EXISTS servicios_freelance (
    publicacion_id INT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    materia VARCHAR(50) NOT NULL,
    precio_hora INT NOT NULL CHECK (precio_hora >= 0),
    disponibilidad_horaria VARCHAR(255) NOT NULL,
    descripcion TEXT NOT NULL,
    CONSTRAINT fk_freelance_base FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE
);

-- =============================================================================
-- 6. PRODUCTOS_MARKETPLACE
-- =============================================================================
CREATE TABLE IF NOT EXISTS productos_marketplace (
    publicacion_id INT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    precio INT NOT NULL CHECK (precio >= 0),
    estado_articulo VARCHAR(20) NOT NULL CHECK (estado_articulo IN ('nuevo', 'usado', 'poco uso')),
    categoria VARCHAR(50) NOT NULL,
    descripcion TEXT NOT NULL,
    CONSTRAINT fk_marketplace_base FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE
);

-- =============================================================================
-- 7. IMAGENES_PUBLICACION
-- =============================================================================
CREATE TABLE IF NOT EXISTS imagenes_publicacion (
    id SERIAL PRIMARY KEY,
    publicacion_id INT NOT NULL,
    url_imagen TEXT NOT NULL,
    es_principal BOOLEAN DEFAULT false,
    CONSTRAINT fk_imagen_publicacion FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE
);

-- =============================================================================
-- 8. CONVERSACIONES
-- =============================================================================
CREATE TABLE IF NOT EXISTS conversaciones (
    id SERIAL PRIMARY KEY,
    publicacion_id INT,
    comprador_id INT NOT NULL,
    vendedor_id INT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_conversacion_pub FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE SET NULL,
    CONSTRAINT fk_conversacion_comp FOREIGN KEY (comprador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_conversacion_vend FOREIGN KEY (vendedor_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =============================================================================
-- 9. MENSAJES
-- =============================================================================
CREATE TABLE IF NOT EXISTS mensajes (
    id SERIAL PRIMARY KEY,
    conversacion_id INT NOT NULL,
    emisor_id INT NOT NULL,
    contenido TEXT NOT NULL,
    leido BOOLEAN DEFAULT false,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mensaje_conv FOREIGN KEY (conversacion_id) REFERENCES conversaciones(id) ON DELETE CASCADE,
    CONSTRAINT fk_mensaje_emi FOREIGN KEY (emisor_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =============================================================================
-- 10. CALIFICACIONES
-- =============================================================================
CREATE TABLE IF NOT EXISTS calificaciones (
    id SERIAL PRIMARY KEY,
    evaluador_id INT NOT NULL,
    vendedor_id INT NOT NULL,
    publicacion_id INT,
    estrellas INT NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
    comentario VARCHAR(500),
    fecha_evaluacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_calif_evaluador FOREIGN KEY (evaluador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_calif_vendedor FOREIGN KEY (vendedor_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_calif_pub FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE SET NULL
);

-- =============================================================================
-- 11. PUBLICACIONES_GUARDADAS
-- =============================================================================
CREATE TABLE IF NOT EXISTS publicaciones_guardadas (
    usuario_id INT NOT NULL,
    publicacion_id INT NOT NULL,
    fecha_guardado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, publicacion_id),
    CONSTRAINT fk_guardada_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_guardada_pub FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE
);

-- =============================================================================
-- 12. LOG_AUDITORIA
-- =============================================================================
CREATE TABLE IF NOT EXISTS log_auditoria (
    id SERIAL PRIMARY KEY,
    usuario_id INT,
    accion VARCHAR(100) NOT NULL,
    detalles TEXT,
    fecha_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- =============================================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_institucion ON usuarios(institucion_id);
CREATE INDEX IF NOT EXISTS idx_publicaciones_usuario ON publicaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_publicaciones_tipo ON publicaciones(tipo);
CREATE INDEX IF NOT EXISTS idx_publicaciones_estado ON publicaciones(estado);
CREATE INDEX IF NOT EXISTS idx_servicios_materia ON servicios_freelance(materia);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos_marketplace(categoria);
CREATE INDEX IF NOT EXISTS idx_conversaciones_comprador ON conversaciones(comprador_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_vendedor ON conversaciones(vendedor_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_conversacion ON mensajes(conversacion_id);
CREATE INDEX IF NOT EXISTS idx_calificaciones_vendedor ON calificaciones(vendedor_id);
CREATE INDEX IF NOT EXISTS idx_guardadas_usuario ON publicaciones_guardadas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_log_usuario ON log_auditoria(usuario_id);

COMMIT;


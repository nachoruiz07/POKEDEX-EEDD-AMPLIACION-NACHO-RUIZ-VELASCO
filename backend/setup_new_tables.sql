-- =============================================
-- Pokédex 2026 – Nuevas tablas y vistas
-- Ejecutar este script sobre la base de datos pokedex_2026
-- NO modifica la tabla pokemon existente
-- =============================================

-- 1. Tabla de entrenadores
CREATE TABLE IF NOT EXISTS entrenadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar entrenador por defecto (usuario) y NPC
INSERT IGNORE INTO entrenadores (id, nombre) VALUES (1, 'Ash');
INSERT IGNORE INTO entrenadores (id, nombre) VALUES (2, 'NPC Gary');

-- 2. Tabla de pokémon capturados por entrenadores
CREATE TABLE IF NOT EXISTS pokemon_entrenador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrenador_id INT NOT NULL,
    pokemon_id INT NOT NULL,            -- ID del Pokémon en PokeAPI
    nombre VARCHAR(100) NOT NULL,
    nivel INT DEFAULT 5,
    ataque INT DEFAULT 50,
    defensa INT DEFAULT 50,
    velocidad INT DEFAULT 50,
    fecha_captura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (entrenador_id) REFERENCES entrenadores(id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- 3. Índice para búsqueda optimizada por nombre
CREATE INDEX idx_pokemon_entrenador_nombre
    ON pokemon_entrenador(nombre);

-- 4. Vista para el Salón de la Fama (top 10 competitivo)
-- Calcula puntuación total = nivel + ataque + defensa + velocidad
CREATE OR REPLACE VIEW vista_top_competitivo AS
SELECT
    pe.id,
    pe.nombre,
    pe.nivel,
    pe.ataque,
    pe.defensa,
    pe.velocidad,
    (pe.nivel + pe.ataque + pe.defensa + pe.velocidad) AS puntuacion_total,
    e.nombre AS entrenador
FROM pokemon_entrenador pe
JOIN entrenadores e ON pe.entrenador_id = e.id
ORDER BY puntuacion_total DESC
LIMIT 10;

-- 5. Tabla de gimnasios (ampliación requerida)
CREATE TABLE IF NOT EXISTS gimnasio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    lider_id INT,
    tipo_especialidad VARCHAR(50),
    medalla VARCHAR(100),
    FOREIGN KEY (lider_id) REFERENCES entrenadores(id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

-- Insertar algunos gimnasios de ejemplo
INSERT IGNORE INTO gimnasio (id, nombre, lider_id, tipo_especialidad, medalla) VALUES 
(1, 'Gimnasio Plateado', 2, 'roca', 'Medalla Roca'),
(2, 'Gimnasio Celeste', 1, 'agua', 'Medalla Cascada');

-- 6. Índice en la tabla pokemon original para optimizar búsquedas (+1000 registros)
-- Se asume que la tabla pokemon ya existe en pokedex_2026
CREATE INDEX idx_nombre ON pokemon(nombre);


const db = require('../db');

// =============================================
// GET /api/pokemon-api
// Obtener lista de 1000+ Pokémon desde PokeAPI externa
// Transforma los datos (id, nombre, imagen) y los envía al frontend
// =============================================
const getPokemonApi = async (req, res) => {
    try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1000');
        const data = await response.json();

        // Transformar datos: extraer id del URL y construir imagen
        const pokemon = data.results.map((p, index) => {
            const id = index + 1;
            return {
                id,
                nombre: p.name,
                imagen: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
            };
        });

        res.json({ success: true, data: pokemon, total: pokemon.length });
    } catch (error) {
        console.error('Error fetching from PokeAPI:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo Pokémon de PokeAPI', error: error.message });
    }
};

// =============================================
// POST /api/capturar
// Capturar un Pokémon: INSERT en pokemon_entrenador
// Asocia el Pokémon con el entrenador fijo ID=1
// =============================================
const capturarPokemon = async (req, res) => {
    try {
        const { pokemon_id, nombre, nivel, ataque, defensa, velocidad } = req.body;

        // Validar datos requeridos
        if (!pokemon_id || !nombre) {
            return res.status(400).json({ success: false, message: 'Se requiere pokemon_id y nombre' });
        }

        // Insertar en pokemon_entrenador con entrenador_id = 1 (usuario fijo)
        const [result] = await db.query(
            `INSERT INTO pokemon_entrenador (entrenador_id, pokemon_id, nombre, nivel, ataque, defensa, velocidad)
             VALUES (1, ?, ?, ?, ?, ?, ?)`,
            [pokemon_id, nombre, nivel || 5, ataque || 50, defensa || 50, velocidad || 50]
        );

        res.status(201).json({
            success: true,
            message: `¡${nombre} capturado con éxito!`,
            data: { id: result.insertId, pokemon_id, nombre }
        });
    } catch (error) {
        console.error('Error capturando Pokémon:', error);
        res.status(500).json({ success: false, message: 'Error al capturar Pokémon', error: error.message });
    }
};

// =============================================
// GET /api/equipo
// Obtener todos los Pokémon capturados del entrenador ID=1
// =============================================
const getEquipo = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id, pokemon_id, nombre, nivel, ataque, defensa, velocidad, fecha_captura
             FROM pokemon_entrenador
             WHERE entrenador_id = 1
             ORDER BY fecha_captura DESC`
        );
        res.json({ success: true, data: rows, total: rows.length });
    } catch (error) {
        console.error('Error obteniendo equipo:', error);
        res.status(500).json({ success: false, message: 'Error al obtener equipo', error: error.message });
    }
};

// =============================================
// PUT /api/entrenar/:id
// Entrenar un Pokémon: aumentar nivel y stats
// Si nivel >= 30 → simular evolución añadiendo sufijo "Evo"
// =============================================
const entrenarPokemon = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Verificar que el Pokémon existe y pertenece al entrenador
        const [rows] = await db.query(
            'SELECT * FROM pokemon_entrenador WHERE id = ? AND entrenador_id = 1',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Pokémon no encontrado en tu equipo' });
        }

        const pokemon = rows[0];

        // 2. Calcular nuevos stats (subir nivel +3, stats +5 cada uno)
        const nuevoNivel = pokemon.nivel + 3;
        const nuevoAtaque = pokemon.ataque + 5;
        const nuevaDefensa = pokemon.defensa + 5;
        const nuevaVelocidad = pokemon.velocidad + 5;

        // 3. Simular evolución si nivel >= 30 (añadir "Evo" si no lo tiene ya)
        let nuevoNombre = pokemon.nombre;
        let evoluciono = false;
        if (nuevoNivel >= 30 && !pokemon.nombre.endsWith('-Evo')) {
            nuevoNombre = pokemon.nombre + '-Evo';
            evoluciono = true;
        }

        // 4. Actualizar en base de datos
        await db.query(
            `UPDATE pokemon_entrenador
             SET nivel = ?, ataque = ?, defensa = ?, velocidad = ?, nombre = ?
             WHERE id = ?`,
            [nuevoNivel, nuevoAtaque, nuevaDefensa, nuevaVelocidad, nuevoNombre, id]
        );

        res.json({
            success: true,
            message: evoluciono
                ? `¡${pokemon.nombre} ha evolucionado a ${nuevoNombre}!`
                : `¡${pokemon.nombre} ha sido entrenado! Nivel ${nuevoNivel}`,
            data: {
                id: parseInt(id),
                nombre: nuevoNombre,
                nivel: nuevoNivel,
                ataque: nuevoAtaque,
                defensa: nuevaDefensa,
                velocidad: nuevaVelocidad,
                evoluciono
            }
        });
    } catch (error) {
        console.error('Error entrenando Pokémon:', error);
        res.status(500).json({ success: false, message: 'Error al entrenar Pokémon', error: error.message });
    }
};

// =============================================
// DELETE /api/liberar/:id
// Liberar un Pokémon: eliminar de pokemon_entrenador
// Validar que existe antes de borrar
// =============================================
const liberarPokemon = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Verificar que existe
        const [rows] = await db.query(
            'SELECT nombre FROM pokemon_entrenador WHERE id = ? AND entrenador_id = 1',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Pokémon no encontrado en tu equipo' });
        }

        const nombre = rows[0].nombre;

        // 2. Eliminar
        await db.query('DELETE FROM pokemon_entrenador WHERE id = ?', [id]);

        res.json({
            success: true,
            message: `${nombre} ha sido liberado. ¡Adiós, ${nombre}!`
        });
    } catch (error) {
        console.error('Error liberando Pokémon:', error);
        res.status(500).json({ success: false, message: 'Error al liberar Pokémon', error: error.message });
    }
};

// =============================================
// GET /api/top
// Salón de la Fama: consultar vista_top_competitivo
// Devuelve los 10 Pokémon con mayor puntuación total
// =============================================
const getTop = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vista_top_competitivo');
        res.json({ success: true, data: rows, total: rows.length });
    } catch (error) {
        console.error('Error obteniendo top competitivo:', error);
        res.status(500).json({ success: false, message: 'Error al obtener Salón de la Fama', error: error.message });
    }
};

// =============================================
// GET /api/busqueda?nombre=
// Búsqueda optimizada con índice
// Mide tiempo de ejecución y lo devuelve junto a los resultados
// =============================================
const busqueda = async (req, res) => {
    try {
        const { nombre } = req.query;

        if (!nombre) {
            return res.status(400).json({ success: false, message: 'Se requiere parámetro nombre' });
        }

        // Medir tiempo de ejecución
        const start = Date.now();

        // Consulta SQL usando el índice idx_pokemon_entrenador_nombre
        const [rows] = await db.query(
            `SELECT id, pokemon_id, nombre, nivel, ataque, defensa, velocidad, fecha_captura
             FROM pokemon_entrenador
             WHERE nombre LIKE ?
             ORDER BY nombre ASC`,
            [`%${nombre}%`]
        );

        const end = Date.now();
        const tiempoMs = end - start;

        res.json({
            success: true,
            data: rows,
            total: rows.length,
            tiempo_ms: tiempoMs,
            mensaje: `Búsqueda completada en ${tiempoMs}ms — ${rows.length} resultado(s)`
        });
    } catch (error) {
        console.error('Error en búsqueda:', error);
        res.status(500).json({ success: false, message: 'Error en la búsqueda', error: error.message });
    }
};

// =============================================
// POST /api/intercambio
// Intercambio de Pokémon entre entrenador 1 (usuario) y entrenador 2 (NPC)
// Usa TRANSACCIONES para garantizar integridad:
//
// FUNCIONAMIENTO DE LA TRANSACCIÓN:
// 1. START TRANSACTION → inicia la transacción, ningún cambio es permanente aún
// 2. Se obtienen los datos del Pokémon del usuario (entrenador 1)
// 3. Se obtienen los datos del Pokémon del NPC (entrenador 2)
// 4. Se intercambian los pokemon_id y nombre entre ambos registros
//    - El Pokémon del usuario pasa al NPC
//    - El Pokémon del NPC pasa al usuario
// 5. Si todo es correcto → COMMIT (los cambios se hacen permanentes)
// 6. Si hay algún error → ROLLBACK (se deshacen TODOS los cambios)
//
// Esto garantiza que el intercambio es ATÓMICO: o se completa todo o no se hace nada.
// Si el servidor se cae a mitad del intercambio, no se pierde ningún Pokémon.
// =============================================
const intercambio = async (req, res) => {
    // Necesitamos una conexión individual para manejar la transacción
    // (no se puede usar el pool directamente con transacciones)
    const connection = await db.getConnection();

    try {
        const { mi_pokemon_id, npc_pokemon_id } = req.body;

        if (!mi_pokemon_id || !npc_pokemon_id) {
            connection.release();
            return res.status(400).json({
                success: false,
                message: 'Se requiere mi_pokemon_id y npc_pokemon_id'
            });
        }

        // ---- START TRANSACTION ----
        // Inicia la transacción: a partir de aquí, los cambios no son permanentes
        await connection.query('START TRANSACTION');

        // Obtener Pokémon del usuario (entrenador 1)
        const [misPokemon] = await connection.query(
            'SELECT * FROM pokemon_entrenador WHERE id = ? AND entrenador_id = 1',
            [mi_pokemon_id]
        );

        if (misPokemon.length === 0) {
            // Si no existe, hacemos ROLLBACK por seguridad y salimos
            await connection.query('ROLLBACK');
            connection.release();
            return res.status(404).json({ success: false, message: 'Tu Pokémon no fue encontrado' });
        }

        // Obtener Pokémon del NPC (entrenador 2)
        const [npcPokemon] = await connection.query(
            'SELECT * FROM pokemon_entrenador WHERE id = ? AND entrenador_id = 2',
            [npc_pokemon_id]
        );

        if (npcPokemon.length === 0) {
            // Si no existe, ROLLBACK
            await connection.query('ROLLBACK');
            connection.release();
            return res.status(404).json({ success: false, message: 'El Pokémon del NPC no fue encontrado' });
        }

        const miPoke = misPokemon[0];
        const npcPoke = npcPokemon[0];

        // Intercambiar: el Pokémon del usuario pasa al NPC
        await connection.query(
            `UPDATE pokemon_entrenador
             SET entrenador_id = 2, pokemon_id = ?, nombre = ?
             WHERE id = ?`,
            [miPoke.pokemon_id, miPoke.nombre, npc_pokemon_id]
        );

        // Intercambiar: el Pokémon del NPC pasa al usuario
        await connection.query(
            `UPDATE pokemon_entrenador
             SET entrenador_id = 1, pokemon_id = ?, nombre = ?
             WHERE id = ?`,
            [npcPoke.pokemon_id, npcPoke.nombre, mi_pokemon_id]
        );

        // ---- COMMIT ----
        // Todo fue correcto: los cambios se hacen permanentes en la base de datos
        await connection.query('COMMIT');
        connection.release();

        res.json({
            success: true,
            message: `¡Intercambio exitoso! Enviaste a ${miPoke.nombre} y recibiste a ${npcPoke.nombre}`,
            data: {
                enviado: { id: mi_pokemon_id, nombre: miPoke.nombre },
                recibido: { id: npc_pokemon_id, nombre: npcPoke.nombre }
            }
        });

    } catch (error) {
        // ---- ROLLBACK ----
        // Si ocurre cualquier error, se deshacen TODOS los cambios de la transacción
        // Esto protege la integridad de los datos
        await connection.query('ROLLBACK');
        connection.release();
        console.error('Error en intercambio (ROLLBACK ejecutado):', error);
        res.status(500).json({ success: false, message: 'Error en el intercambio. Se ha revertido la operación.', error: error.message });
    }
};

module.exports = {
    getPokemonApi,
    capturarPokemon,
    getEquipo,
    entrenarPokemon,
    liberarPokemon,
    getTop,
    busqueda,
    intercambio
};

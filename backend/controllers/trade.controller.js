const db = require('../db');

// GET /api/trade/equipos
// Retorna los Pokémon del usuario (1) y del NPC (2)
const getTradeEquipos = async (req, res) => {
    try {
        const { refresh } = req.query;

        // Si se solicita refresh, eliminamos todos los pokes del NPC para generar nuevos
        if (refresh === 'true') {
            await db.query('DELETE FROM pokemon_entrenador WHERE entrenador_id = 2');
        }

        let [npcPokemon] = await db.query(
            `SELECT * FROM pokemon_entrenador WHERE entrenador_id = 2 ORDER BY fecha_captura DESC`
        );

        // Si el NPC no tiene Pokémon (o se acaban de borrar), le damos 6 aleatorios emparejando el ID original
        if (npcPokemon.length === 0) {
            const fetchRes = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1000');
            const data = await fetchRes.json();

            for (let i = 0; i < 6; i++) {
                const randIndex = Math.floor(Math.random() * 1000);
                const nombre = data.results[randIndex].name;
                const pokemon_id = randIndex + 1; // pokeapi index + 1 map
                
                await db.query(
                    `INSERT INTO pokemon_entrenador (entrenador_id, pokemon_id, nombre, nivel, ataque, defensa, velocidad)
                     VALUES (2, ?, ?, ?, ?, ?, ?)`,
                     [pokemon_id, nombre, Math.floor(Math.random() * 50) + 5, Math.floor(Math.random() * 100) + 20, Math.floor(Math.random() * 100) + 20, Math.floor(Math.random() * 100) + 20]
                );
            }
            [npcPokemon] = await db.query(
                `SELECT * FROM pokemon_entrenador WHERE entrenador_id = 2 ORDER BY fecha_captura DESC`
            );
        }

        const [usuarioPokemon] = await db.query(
            `SELECT * FROM pokemon_entrenador WHERE entrenador_id = 1 ORDER BY fecha_captura DESC`
        );

        res.json({
            success: true,
            data: {
                usuario: usuarioPokemon,
                npc: npcPokemon
            }
        });
    } catch (error) {
        console.error('Error al obtener equipos de trade:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor', error: error.message });
    }
};

// POST /api/trade
// Endpoint principal para realizar un intercambio con validaciones
const realizarTrade = async (req, res) => {
    // 1. Obtener conexión única para manejar nuestra transacción de forma aislada
    const connection = await db.getConnection();
    
    try {
        const { pokemonUsuarioId, pokemonNpcId } = req.body;
        
        if (!pokemonUsuarioId || !pokemonNpcId) {
            connection.release();
            return res.status(400).json({ success: false, message: 'Faltan IDs de los Pokémon' });
        }

        // 2. START TRANSACTION
        // Inicia la transacción. Esto nos asegura que las operaciones siguientes 
        // a la DB, actúen como una única unidad lógica. Ninguna operación 
        // se hará permanente hasta no ejecutar COMMIT.
        await connection.query('START TRANSACTION');

        // 3. Verificar que ambos Pokémon existen en la tabla y revisar propiedad
        const [pokeUsuarioRows] = await connection.query(
            'SELECT * FROM pokemon_entrenador WHERE id = ?',
            [pokemonUsuarioId]
        );
        const [pokeNpcRows] = await connection.query(
            'SELECT * FROM pokemon_entrenador WHERE id = ?',
            [pokemonNpcId]
        );

        if (pokeUsuarioRows.length === 0 || pokeNpcRows.length === 0) {
            // Si uno de los Pokémon no existe -> cancelar
            await connection.query('ROLLBACK');
            connection.release();
            return res.status(404).json({ success: false, message: 'Uno o ambos Pokémon no existen en la base de datos' });
        }

        const pokeUsuario = pokeUsuarioRows[0];
        const pokeNpc = pokeNpcRows[0];

        // Verificar pertenencia al entrenador correcto
        if (pokeUsuario.entrenador_id !== 1) {
            // Si no pertenece al entrenador correcto -> cancelar
            await connection.query('ROLLBACK');
            connection.release();
            return res.status(403).json({ success: false, message: 'El primer Pokémon proporcionado no pertenece al usuario (entrenador 1)' });
        }
        
        if (pokeNpc.entrenador_id !== 2) {
            // Si no pertenece al entrenador correcto -> cancelar
            await connection.query('ROLLBACK');
            connection.release();
            return res.status(403).json({ success: false, message: 'El segundo Pokémon proporcionado no pertenece al NPC (entrenador 2)' });
        }

        // 4. Intercambiar los entrenadores
        // El Pokémon del usuario pasa al NPC
        await connection.query(
            'UPDATE pokemon_entrenador SET entrenador_id = 2 WHERE id = ?',
            [pokemonUsuarioId]
        );
        // El Pokémon del NPC pasa al usuario
        await connection.query(
            'UPDATE pokemon_entrenador SET entrenador_id = 1 WHERE id = ?',
            [pokemonNpcId]
        );

        // 5. COMMIT
        // Si no falló ninguna query y llegamos hasta aquí, todo es correcto.
        // Hacemos que los intercambios (los UPDATES) sean permanentes.
        await connection.query('COMMIT');
        connection.release();

        res.json({ success: true, message: 'Intercambio realizado correctamente' });

    } catch (error) {
        // 6. ROLLBACK
        // Si ocurre CUALQUIER error en medio del proceso (e.g. error de SQL temporal, caida, etc.),
        // el catch lo captura y se revierte la transacción. Así evitamos inconsistencias donde un Pokémon se transfiera sin 
        // que el otro lo haga de vuelta, manteniendo todo íntegro.
        await connection.query('ROLLBACK');
        connection.release();
        console.error('Error durante el trade (Transacción revertida):', error);
        res.status(500).json({ success: false, message: 'Error interno; intercambio revertido' });
    }
};

module.exports = {
    getTradeEquipos,
    realizarTrade
};

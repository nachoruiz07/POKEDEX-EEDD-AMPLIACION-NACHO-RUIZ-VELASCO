const db = require('../db');

// =============================================
// POST /api/load-pokemon
// Carga masiva de +1000 Pokémon reales desde PokeAPI
//
// Proceso:
// 1. Consulta https://pokeapi.co/api/v2/pokemon?limit=1000
// 2. Para cada Pokémon, obtiene sus detalles (stats y tipos)
// 3. Inserta en la tabla `pokemon` evitando duplicados
// 4. Incluye un delay de 50ms entre peticiones para no saturar la API
// 5. Solo se ejecuta una vez (ignora duplicados)
//
// Campos insertados:
//   nombre       → nombre del Pokémon
//   tipo_principal → primer tipo (en español si es posible, sino en inglés)
//   nivel        → 1 por defecto
//   ataque       → stat "attack"
//   defensa      → stat "defense"
//   velocidad    → stat "speed"
// =============================================
const loadPokemon = async (req, res) => {
    try {
        console.log('🚀 Iniciando carga masiva de Pokémon desde PokeAPI...');

        // 1. Obtener lista de 1000 Pokémon desde PokeAPI
        const listResponse = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1000');
        const listData = await listResponse.json();
        const pokemonList = listData.results;

        console.log(`📋 ${pokemonList.length} Pokémon encontrados en PokeAPI`);

        // 2. Obtener nombres ya existentes en la tabla para evitar duplicados
        const [existingRows] = await db.query('SELECT nombre FROM pokemon');
        const existingNames = new Set(existingRows.map(r => r.nombre.toLowerCase()));
        console.log(`📊 ${existingNames.size} Pokémon ya existen en la base de datos`);

        let insertados = 0;
        let omitidos = 0;
        let errores = 0;

        // Mapeo de tipos inglés → español para la base de datos
        const tipoTraduccion = {
            'fire': 'fuego', 'water': 'agua', 'grass': 'planta',
            'electric': 'eléctrico', 'ice': 'hielo', 'fighting': 'lucha',
            'poison': 'veneno', 'ground': 'tierra', 'flying': 'volador',
            'psychic': 'psíquico', 'bug': 'bicho', 'rock': 'roca',
            'ghost': 'fantasma', 'dragon': 'dragón', 'dark': 'siniestro',
            'steel': 'acero', 'fairy': 'hada', 'normal': 'normal',
        };

        // 3. Procesar cada Pokémon individualmente
        for (let i = 0; i < pokemonList.length; i++) {
            const pokemon = pokemonList[i];

            // Comprobar si ya existe (evitar duplicados)
            if (existingNames.has(pokemon.name.toLowerCase())) {
                omitidos++;
                continue;
            }

            try {
                // Obtener detalles del Pokémon desde su URL individual
                const detailResponse = await fetch(pokemon.url);
                const detail = await detailResponse.json();

                // Extraer tipo principal (primer tipo)
                const tipoIngles = detail.types[0]?.type?.name || 'normal';
                const tipoPrincipal = tipoTraduccion[tipoIngles] || tipoIngles;

                // Extraer stats: attack, defense, speed
                const stats = {};
                detail.stats.forEach(s => {
                    stats[s.stat.name] = s.base_stat;
                });

                const ataque = stats['attack'] || 50;
                const defensa = stats['defense'] || 50;
                const velocidad = stats['speed'] || 50;

                // Insertar en la tabla pokemon con nivel = 1 por defecto
                await db.query(
                    `INSERT INTO pokemon (nombre, tipo_principal, nivel, ataque, defensa, velocidad)
                     VALUES (?, ?, 1, ?, ?, ?)`,
                    [pokemon.name, tipoPrincipal, ataque, defensa, velocidad]
                );

                insertados++;
                existingNames.add(pokemon.name.toLowerCase());

                // Progreso por consola cada 50 Pokémon
                if (insertados % 50 === 0) {
                    console.log(`⏳ Progreso: ${insertados} insertados, ${omitidos} omitidos, ${i + 1}/${pokemonList.length} procesados`);
                }

                // Delay de 50ms entre peticiones para no saturar la API
                await new Promise(resolve => setTimeout(resolve, 50));

            } catch (detailError) {
                errores++;
                console.error(`❌ Error procesando ${pokemon.name}:`, detailError.message);
            }
        }

        console.log(`✅ Carga masiva completada: ${insertados} insertados, ${omitidos} omitidos, ${errores} errores`);

        res.json({
            success: true,
            message: `Carga masiva completada: ${insertados} Pokémon insertados`,
            data: {
                insertados,
                omitidos,
                errores,
                total_procesados: pokemonList.length
            }
        });

    } catch (error) {
        console.error('❌ Error en carga masiva:', error);
        res.status(500).json({
            success: false,
            message: 'Error en la carga masiva de Pokémon',
            error: error.message
        });
    }
};

module.exports = { loadPokemon };

const BASE_URL = 'http://localhost:3001/api';

/**
 * Fetch all pokemon from the backend, with optional filters.
 * @param {Object} params - { nombre, tipo, nivel }
 */
export async function fetchPokemon(params = {}) {
    const query = new URLSearchParams();
    if (params.nombre) query.set('nombre', params.nombre);
    if (params.tipo) query.set('tipo', params.tipo);
    if (params.nivel) query.set('nivel', params.nivel);

    const url = `${BASE_URL}/pokemon${query.toString() ? '?' + query.toString() : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Unknown error');
    return json.data;
}

/**
 * Fetch a single pokemon by id from the backend.
 */
export async function fetchPokemonById(id) {
    const res = await fetch(`${BASE_URL}/pokemon/${id}`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Unknown error');
    return json.data;
}

// Cache for PokeAPI images to avoid repeated requests
const imageCache = new Map();

/**
 * Fetch official artwork from PokeAPI using the pokemon name.
 * Returns null if not found.
 */
export async function fetchPokemonImage(nombre) {
    const key = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (imageCache.has(key)) return imageCache.get(key);

    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${key}`);
        if (!res.ok) {
            imageCache.set(key, null);
            return null;
        }
        const data = await res.json();
        const img = data?.sprites?.other?.['official-artwork']?.front_default ?? null;
        imageCache.set(key, img);
        return img;
    } catch {
        imageCache.set(key, null);
        return null;
    }
}

// =============================================
// NUEVAS FUNCIONES – Pokédex extendida
// =============================================

/**
 * Obtener 1000 Pokémon desde PokeAPI (vía nuestro backend)
 */
export async function fetchPokemonApi() {
    const res = await fetch(`${BASE_URL}/pokemon-api`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error desconocido');
    return json.data;
}

/**
 * Capturar un Pokémon (INSERT en pokemon_entrenador)
 */
export async function capturarPokemon(pokemon) {
    const res = await fetch(`${BASE_URL}/capturar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pokemon),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error al capturar');
    return json;
}

/**
 * Obtener equipo (Pokémon capturados del entrenador)
 */
export async function fetchEquipo() {
    const res = await fetch(`${BASE_URL}/equipo`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error desconocido');
    return json.data;
}

/**
 * Entrenar un Pokémon (UPDATE: sube nivel y stats)
 */
export async function entrenarPokemon(id) {
    const res = await fetch(`${BASE_URL}/entrenar/${id}`, {
        method: 'PUT',
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error al entrenar');
    return json;
}

/**
 * Liberar un Pokémon (DELETE de pokemon_entrenador)
 */
export async function liberarPokemon(id) {
    const res = await fetch(`${BASE_URL}/liberar/${id}`, {
        method: 'DELETE',
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error al liberar');
    return json;
}

/**
 * Salón de la Fama – Top 10 competitivo (vista SQL)
 */
export async function fetchTop() {
    const res = await fetch(`${BASE_URL}/top`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error desconocido');
    return json.data;
}

/**
 * Búsqueda optimizada con medición de tiempo
 */
export async function busquedaPokemon(nombre) {
    const res = await fetch(`${BASE_URL}/busqueda?nombre=${encodeURIComponent(nombre)}`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error desconocido');
    return json; // devuelve { success, data, total, tiempo_ms, mensaje }
}

/**
 * Intercambio de Pokémon con NPC (transacción SQL)
 */
export async function intercambioPokemon(miPokemonId, npcPokemonId) {
    const res = await fetch(`${BASE_URL}/intercambio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mi_pokemon_id: miPokemonId, npc_pokemon_id: npcPokemonId }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error en intercambio');
    return json;
}

/**
 * Carga masiva de Pokémon reales desde PokeAPI hacia la tabla 'pokemon' (backend)
 */
export async function loadPokemonBulk() {
    const res = await fetch(`${BASE_URL}/load-pokemon`, {
        method: 'POST',
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Error en carga masiva');
    return json;
}

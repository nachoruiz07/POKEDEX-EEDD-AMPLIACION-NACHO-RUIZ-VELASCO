const express = require('express');
const router = express.Router();
const {
    getPokemonApi,
    capturarPokemon,
    getEquipo,
    entrenarPokemon,
    liberarPokemon,
    getTop,
    busqueda,
    intercambio
} = require('../controllers/pokedexController');

// GET /api/pokemon-api → 1000 Pokémon desde PokeAPI
router.get('/pokemon-api', getPokemonApi);

// POST /api/capturar → Capturar Pokémon (INSERT)
router.post('/capturar', capturarPokemon);

// GET /api/equipo → Pokémon capturados del entrenador
router.get('/equipo', getEquipo);

// PUT /api/entrenar/:id → Entrenar Pokémon (UPDATE)
router.put('/entrenar/:id', entrenarPokemon);

// DELETE /api/liberar/:id → Liberar Pokémon (DELETE)
router.delete('/liberar/:id', liberarPokemon);

// GET /api/top → Salón de la Fama (vista SQL)
router.get('/top', getTop);

// GET /api/busqueda?nombre= → Búsqueda optimizada con índice
router.get('/busqueda', busqueda);

// POST /api/intercambio → Intercambio con transacciones
router.post('/intercambio', intercambio);

module.exports = router;

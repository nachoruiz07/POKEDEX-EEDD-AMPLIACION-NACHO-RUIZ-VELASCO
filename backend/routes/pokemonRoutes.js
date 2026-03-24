const express = require('express');
const router = express.Router();
const { getAllPokemon, getPokemonById } = require('../controllers/pokemonController');

// GET /api/pokemon (supports ?nombre=, ?tipo=, ?nivel= query params)
router.get('/', getAllPokemon);

// GET /api/pokemon/:id
router.get('/:id', getPokemonById);

module.exports = router;

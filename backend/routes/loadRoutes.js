const express = require('express');
const router = express.Router();
const { loadPokemon } = require('../controllers/loadController');

// POST /api/load-pokemon → Carga masiva de +1000 Pokémon desde PokeAPI
router.post('/load-pokemon', loadPokemon);

module.exports = router;

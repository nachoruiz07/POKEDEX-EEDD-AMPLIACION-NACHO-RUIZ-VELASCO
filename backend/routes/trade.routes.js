const express = require('express');
const router = express.Router();
const { getTradeEquipos, realizarTrade } = require('../controllers/trade.controller');

// GET /api/trade/equipos
// Retrieve both User and NPC teams for the trading desk UI
router.get('/equipos', getTradeEquipos);

// POST /api/trade
// Performs the transaction swap between the two specified trainer pokemons
router.post('/', realizarTrade);

module.exports = router;

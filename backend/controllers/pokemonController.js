const db = require('../db');

// GET /api/pokemon  (with optional ?nombre=, ?tipo=, ?nivel= query params)
const getAllPokemon = async (req, res) => {
    try {
        const { nombre, tipo, nivel } = req.query;

        let query = 'SELECT id, nombre, tipo_principal, nivel, ataque, defensa, velocidad FROM pokemon';
        const params = [];
        const conditions = [];

        if (nombre) {
            conditions.push('nombre LIKE ?');
            params.push(`%${nombre}%`);
        }

        if (tipo) {
            conditions.push('tipo_principal = ?');
            params.push(tipo);
        }

        if (nivel) {
            conditions.push('nivel = ?');
            params.push(parseInt(nivel));
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY id ASC';

        const [rows] = await db.query(query, params);
        res.json({ success: true, data: rows, total: rows.length });
    } catch (error) {
        console.error('Error fetching pokemon:', error);
        res.status(500).json({ success: false, message: 'Error retrieving pokemon', error: error.message });
    }
};

// GET /api/pokemon/:id
const getPokemonById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            'SELECT id, nombre, tipo_principal, nivel, ataque, defensa, velocidad FROM pokemon WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Pokemon not found' });
        }

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Error fetching pokemon by id:', error);
        res.status(500).json({ success: false, message: 'Error retrieving pokemon', error: error.message });
    }
};

module.exports = { getAllPokemon, getPokemonById };

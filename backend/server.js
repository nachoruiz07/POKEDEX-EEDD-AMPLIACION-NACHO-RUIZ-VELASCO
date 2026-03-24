require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pokemonRoutes = require('./routes/pokemonRoutes');
const pokedexRoutes = require('./routes/pokedexRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (curl, Postman) and any localhost port
        if (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
            return callback(null, true);
        }
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/pokemon', pokemonRoutes);
app.use('/api', pokedexRoutes);
app.use('/api', require('./routes/loadRoutes'));
app.use('/api/trade', require('./routes/trade.routes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Pokédex PRO API is running 🚀' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`🚀 Pokédex PRO API running on http://localhost:${PORT}`);
});

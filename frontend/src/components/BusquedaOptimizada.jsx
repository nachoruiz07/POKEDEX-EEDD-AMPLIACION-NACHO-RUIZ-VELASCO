import { useState } from 'react';
import { busquedaPokemon } from '../services/api';

// Búsqueda Optimizada: búsqueda con índice SQL y medición de tiempo de respuesta
export default function BusquedaOptimizada() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [tiempoMs, setTiempoMs] = useState(null);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    async function handleSearch(e) {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setError(null);
        setSearched(true);

        try {
            const result = await busquedaPokemon(query.trim());
            setResults(result.data);
            setTiempoMs(result.tiempo_ms);
            setTotal(result.total);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-16">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="text-5xl mb-4">🔍</div>
                <h2 className="text-2xl font-black tracking-wider"
                    style={{
                        fontFamily: "'Orbitron', monospace",
                        background: 'linear-gradient(135deg, #3d7dca, #51cf66)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                    BÚSQUEDA OPTIMIZADA
                </h2>
                <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                    Búsqueda con índice SQL · Mide el tiempo de respuesta en ms
                </p>
            </div>

            {/* Search form */}
            <form onSubmit={handleSearch} className="flex gap-3 mb-8">
                <input
                    type="text"
                    placeholder="Nombre del Pokémon..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    className="flex-1 py-3 px-5 text-sm rounded-xl outline-none transition-all"
                    style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#f1f5f9',
                    }}
                />
                <button type="submit" disabled={loading || !query.trim()}
                    className="search-submit-btn">
                    {loading ? '⏳' : '🔎'} Buscar
                </button>
            </form>

            {/* Tiempo de respuesta */}
            {tiempoMs !== null && (
                <div className="flex items-center justify-center gap-4 mb-8">
                    <div className="timing-badge">
                        <span className="text-xs" style={{ color: '#94a3b8' }}>Tiempo de respuesta</span>
                        <span className="text-2xl font-black" style={{ color: '#51cf66', fontFamily: "'Orbitron', monospace" }}>
                            {tiempoMs}ms
                        </span>
                    </div>
                    <div className="timing-badge">
                        <span className="text-xs" style={{ color: '#94a3b8' }}>Resultados</span>
                        <span className="text-2xl font-black" style={{ color: '#3d7dca', fontFamily: "'Orbitron', monospace" }}>
                            {total}
                        </span>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="text-center py-8">
                    <p className="text-sm" style={{ color: '#e3350d' }}>{error}</p>
                </div>
            )}

            {/* Results */}
            {searched && !loading && !error && results.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-4xl mb-3" style={{ opacity: 0.4 }}>🔍</div>
                    <p className="text-sm" style={{ color: '#64748b' }}>
                        No se encontraron Pokémon con ese nombre en tu equipo
                    </p>
                </div>
            )}

            {results.length > 0 && (
                <div className="flex flex-col gap-3">
                    {results.map((p, i) => (
                        <div key={p.id}
                            className="animate-fade-in-up search-result-card"
                            style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
                            <div className="flex items-center gap-4 px-5 py-4">
                                <img
                                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.pokemon_id}.png`}
                                    alt={p.nombre}
                                    style={{ width: 60, height: 60, objectFit: 'contain', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))' }}
                                />
                                <div className="flex-1">
                                    <h4 className="text-base font-bold capitalize" style={{ color: '#f1f5f9' }}>
                                        {p.nombre}
                                    </h4>
                                    <span className="text-xs" style={{ color: '#64748b' }}>
                                        ID #{p.pokemon_id} · Nivel {p.nivel}
                                    </span>
                                </div>
                                <div className="flex gap-3">
                                    <span className="text-xs" style={{ color: '#e3350d' }}>ATK {p.ataque}</span>
                                    <span className="text-xs" style={{ color: '#3d7dca' }}>DEF {p.defensa}</span>
                                    <span className="text-xs" style={{ color: '#51cf66' }}>VEL {p.velocidad}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

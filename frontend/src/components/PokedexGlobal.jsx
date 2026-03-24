import { useState, useEffect, useMemo } from 'react';
import { fetchPokemonApi, capturarPokemon, loadPokemonBulk } from '../services/api';

// Pokédex Global: 1000 Pokémon desde PokeAPI con paginación y botón de captura
export default function PokedexGlobal({ onNotify }) {
    const [pokemon, setPokemon] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [capturing, setCapturing] = useState(null); // id del pokemon capturándose
    const [loadingBulk, setLoadingBulk] = useState(false); // estado para carga masiva
    const PER_PAGE = 60;

    useEffect(() => {
        loadPokemon();
    }, []);

    async function loadPokemon() {
        setLoading(true);
        try {
            const data = await fetchPokemonApi();
            setPokemon(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Filtrar por búsqueda
    const filtered = useMemo(() => {
        if (!search.trim()) return pokemon;
        const q = search.toLowerCase().trim();
        return pokemon.filter(p => p.nombre.includes(q));
    }, [pokemon, search]);

    // Paginación
    const totalPages = Math.ceil(filtered.length / PER_PAGE);
    const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    // Resetear página al buscar
    useEffect(() => { setPage(1); }, [search]);

    async function handleCapture(p) {
        setCapturing(p.id);
        try {
            const result = await capturarPokemon({
                pokemon_id: p.id,
                nombre: p.nombre,
                nivel: 5,
                ataque: 50,
                defensa: 50,
                velocidad: 50,
            });
            onNotify?.(result.message || `¡${p.nombre} capturado!`, 'success');
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setCapturing(null);
        }
    }

    async function handleBulkLoad() {
        if (!confirm('¿Iniciar carga masiva de +1000 Pokémon? Este proceso puede tardar un poco y solo se realizará una vez (ignorará duplicados).')) return;
        
        setLoadingBulk(true);
        onNotify?.('Iniciando carga de +1000 Pokémon...', 'success');
        try {
            const result = await loadPokemonBulk();
            const { insertados, omitidos } = result.data;
            onNotify?.(`Carga completada: ${insertados} insertados, ${omitidos} ya existían.`, 'success');
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setLoadingBulk(false);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
                <div className="pokeball-spinner" />
                <p style={{ fontFamily: "'Orbitron', monospace", color: '#ffcb05', opacity: 0.8 }}
                    className="text-base font-semibold tracking-widest uppercase">
                    Cargando 1000 Pokémon...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="text-6xl" style={{ opacity: 0.5 }}>⚠️</div>
                <h2 className="text-xl font-bold" style={{ color: '#e3350d' }}>Error</h2>
                <p className="text-sm" style={{ color: '#64748b' }}>{error}</p>
            </div>
        );
    }

    return (
        <div>
            {/* Barra de búsqueda */}
            <div className="flex flex-col items-center gap-4 mb-8">
                <div className="relative w-full max-w-md">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"
                        style={{ color: '#64748b' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Buscar entre 1000 Pokémon..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full py-3 text-sm rounded-xl outline-none transition-all text-center"
                        style={{
                            paddingLeft: '3rem', paddingRight: '1rem',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: '#f1f5f9',
                        }}
                    />
                </div>
                <p className="text-sm" style={{ color: '#64748b', fontFamily: "'Orbitron', monospace" }}>
                    {filtered.length} Pokémon encontrados · Página {page}/{totalPages || 1}
                </p>

                {/* Botón de carga masiva */}
                <button
                    onClick={handleBulkLoad}
                    disabled={loadingBulk}
                    className="mt-4 py-3 px-6 rounded-xl font-bold transition-all flex items-center gap-2"
                    style={{
                        background: loadingBulk ? 'rgba(61,125,202,0.2)' : 'linear-gradient(135deg, rgba(61,125,202,0.2), rgba(61,125,202,0.1))',
                        border: '1px solid rgba(61,125,202,0.3)',
                        color: '#3d7dca',
                        cursor: loadingBulk ? 'not-allowed' : 'pointer',
                        transform: loadingBulk ? 'none' : 'scale(1)',
                        boxShadow: loadingBulk ? 'none' : '0 4px 15px rgba(61,125,202,0.2)'
                    }}
                    onMouseEnter={e => { if (!loadingBulk) { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(61,125,202,0.3), rgba(61,125,202,0.2))'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
                    onMouseLeave={e => { if (!loadingBulk) { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(61,125,202,0.2), rgba(61,125,202,0.1))'; e.currentTarget.style.transform = 'translateY(0)'; } }}
                >
                    {loadingBulk ? (
                        <>
                            <div className="w-5 h-5 border-2 border-t-transparent border-[#3d7dca] rounded-full animate-spin" />
                            Cargando datos a DB (Ver consola Node)...
                        </>
                    ) : (
                        <>
                            ⬇️ Cargar +1000 Pokémon a la Base de Datos
                        </>
                    )}
                </button>
            </div>

            {/* Grid de Pokémon */}
            <div className="grid gap-4 w-full"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                {paginated.map((p, i) => (
                    <div key={p.id}
                        className="animate-fade-in-up pokedex-global-card"
                        style={{ animationDelay: `${(i % 20) * 30}ms`, animationFillMode: 'both' }}>
                        {/* Imagen */}
                        <div className="flex items-center justify-center" style={{ height: 120, background: 'radial-gradient(circle, rgba(61,125,202,0.06) 0%, transparent 70%)' }}>
                            <img
                                src={p.imagen}
                                alt={p.nombre}
                                loading="lazy"
                                style={{ height: 100, width: 100, objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))' }}
                            />
                        </div>
                        {/* Info */}
                        <div className="px-3 pb-3 pt-1 flex flex-col items-center gap-2">
                            <span className="text-xs font-bold" style={{ color: '#64748b', fontFamily: "'Orbitron', monospace" }}>
                                #{String(p.id).padStart(4, '0')}
                            </span>
                            <h4 className="text-sm font-bold capitalize" style={{ color: '#f1f5f9' }}>
                                {p.nombre}
                            </h4>
                            <button
                                onClick={() => handleCapture(p)}
                                disabled={capturing === p.id}
                                className="capture-btn w-full"
                            >
                                {capturing === p.id ? '⏳ Capturando...' : '🔴 Capturar'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                        className="pagination-btn">
                        ← Anterior
                    </button>
                    <span className="text-sm font-bold" style={{ color: '#3d7dca', fontFamily: "'Orbitron', monospace" }}>
                        {page} / {totalPages}
                    </span>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                        className="pagination-btn">
                        Siguiente →
                    </button>
                </div>
            )}
        </div>
    );
}

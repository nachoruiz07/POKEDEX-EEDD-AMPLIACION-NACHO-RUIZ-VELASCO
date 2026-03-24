import { useState, useEffect } from 'react';
import { fetchEquipo, entrenarPokemon, liberarPokemon, intercambioPokemon } from '../services/api';

// Mi Equipo: muestra los Pokémon capturados con acciones de entrenar, liberar e intercambiar
export default function MiEquipo({ onNotify }) {
    const [equipo, setEquipo] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null); // id del pokemon en acción

    useEffect(() => {
        loadEquipo();
    }, []);

    async function loadEquipo() {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchEquipo();
            setEquipo(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Entrenar Pokémon
    async function handleTrain(id) {
        setActionLoading(id);
        try {
            const result = await entrenarPokemon(id);
            onNotify?.(result.message, result.data?.evoluciono ? 'evolution' : 'success');
            await loadEquipo(); // recargar datos
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setActionLoading(null);
        }
    }

    // Liberar Pokémon
    async function handleRelease(id, nombre) {
        if (!confirm(`¿Seguro que quieres liberar a ${nombre}?`)) return;
        setActionLoading(id);
        try {
            const result = await liberarPokemon(id);
            onNotify?.(result.message, 'success');
            await loadEquipo();
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setActionLoading(null);
        }
    }

    // Intercambiar con NPC
    async function handleTrade(miPokemonId) {
        setActionLoading(miPokemonId);
        try {
            // Obtener un Pokémon aleatorio del NPC (entrenador 2)
            // El backend gestionará si el NPC tiene Pokémon disponibles
            const result = await intercambioPokemon(miPokemonId, miPokemonId);
            onNotify?.(result.message, 'success');
            await loadEquipo();
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setActionLoading(null);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
                <div className="pokeball-spinner" />
                <p style={{ fontFamily: "'Orbitron', monospace", color: '#ffcb05', opacity: 0.8 }}
                    className="text-base font-semibold tracking-widest uppercase">
                    Cargando equipo...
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

    if (equipo.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="text-6xl" style={{ opacity: 0.4 }}>📦</div>
                <h2 className="text-xl font-bold" style={{ color: '#f1f5f9' }}>
                    Tu equipo está vacío
                </h2>
                <p className="text-sm" style={{ color: '#64748b' }}>
                    Ve a la Pokédex Global para capturar Pokémon
                </p>
            </div>
        );
    }

    return (
        <div>
            <div className="text-center mb-8">
                <p className="text-sm" style={{ color: '#64748b', fontFamily: "'Orbitron', monospace" }}>
                    {equipo.length} Pokémon en tu equipo
                </p>
            </div>

            <div className="grid gap-6 w-full"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {equipo.map((p, i) => (
                    <div key={p.id}
                        className="animate-fade-in-up equipo-card"
                        style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
                        {/* Header */}
                        <div className="flex items-center gap-4 px-5 pt-5 pb-3">
                            <img
                                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.pokemon_id}.png`}
                                alt={p.nombre}
                                style={{ width: 80, height: 80, objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' }}
                            />
                            <div className="flex-1">
                                <h3 className="text-lg font-bold capitalize" style={{ color: '#f1f5f9', fontFamily: "'Orbitron', monospace" }}>
                                    {p.nombre}
                                </h3>
                                <span className="text-xs" style={{ color: '#64748b' }}>
                                    #{String(p.pokemon_id).padStart(4, '0')} · Capturado {new Date(p.fecha_captura).toLocaleDateString('es-ES')}
                                </span>
                                {p.nombre.endsWith('-Evo') && (
                                    <span className="evolution-badge">✨ Evolucionado</span>
                                )}
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="px-5 pb-3">
                            {[
                                { label: 'Nivel', value: p.nivel, max: 100, color: '#ffcb05' },
                                { label: 'Ataque', value: p.ataque, max: 255, color: '#e3350d' },
                                { label: 'Defensa', value: p.defensa, max: 255, color: '#3d7dca' },
                                { label: 'Velocidad', value: p.velocidad, max: 255, color: '#51cf66' },
                            ].map(s => (
                                <div key={s.label} className="flex items-center gap-2 mb-1">
                                    <span className="text-xs w-16 text-right flex-shrink-0" style={{ color: '#94a3b8' }}>{s.label}</span>
                                    <div className="stat-bar-track flex-1">
                                        <div className="stat-bar-fill" style={{ width: `${Math.min((s.value / s.max) * 100, 100)}%`, background: s.color }} />
                                    </div>
                                    <span className="text-xs font-bold w-8 text-right" style={{ color: s.color }}>{s.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2 px-5 pb-5">
                            <button
                                onClick={() => handleTrain(p.id)}
                                disabled={actionLoading === p.id}
                                className="action-btn train-btn flex-1"
                            >
                                ⚡ Entrenar
                            </button>
                            <button
                                onClick={() => handleTrade(p.id)}
                                disabled={actionLoading === p.id}
                                className="action-btn trade-btn flex-1"
                            >
                                🔄 Intercambiar
                            </button>
                            <button
                                onClick={() => handleRelease(p.id, p.nombre)}
                                disabled={actionLoading === p.id}
                                className="action-btn release-btn flex-1"
                            >
                                🕊️ Liberar
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

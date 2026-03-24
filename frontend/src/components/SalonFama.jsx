import { useState, useEffect } from 'react';
import { fetchTop } from '../services/api';

// Salón de la Fama: Top 10 Pokémon competitivos desde la vista SQL
export default function SalonFama() {
    const [top, setTop] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadTop();
    }, []);

    async function loadTop() {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchTop();
            setTop(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
                <div className="pokeball-spinner" />
                <p style={{ fontFamily: "'Orbitron', monospace", color: '#ffcb05', opacity: 0.8 }}
                    className="text-base font-semibold tracking-widest uppercase">
                    Cargando Salón de la Fama...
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

    if (top.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="text-6xl" style={{ opacity: 0.4 }}>🏆</div>
                <h2 className="text-xl font-bold" style={{ color: '#f1f5f9' }}>
                    El Salón de la Fama está vacío
                </h2>
                <p className="text-sm" style={{ color: '#64748b' }}>
                    Captura y entrena Pokémon para verlos aquí
                </p>
            </div>
        );
    }

    // Medallas por posición
    const medals = ['🥇', '🥈', '🥉'];

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-10">
                <div className="text-5xl mb-4">🏆</div>
                <h2 className="text-2xl font-black tracking-wider"
                    style={{
                        fontFamily: "'Orbitron', monospace",
                        background: 'linear-gradient(135deg, #ffcb05, #e3350d)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                    SALÓN DE LA FAMA
                </h2>
                <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                    Top 10 Pokémon con mayor puntuación competitiva
                </p>
            </div>

            {/* Ranking list */}
            <div className="flex flex-col gap-4">
                {top.map((p, i) => (
                    <div key={p.id}
                        className="animate-fade-in-up hall-of-fame-card"
                        style={{
                            animationDelay: `${i * 80}ms`,
                            animationFillMode: 'both',
                            border: i === 0 ? '1px solid rgba(255,203,5,0.4)' : '1px solid rgba(255,255,255,0.06)',
                            background: i === 0
                                ? 'linear-gradient(135deg, rgba(255,203,5,0.08), rgba(227,53,13,0.05))'
                                : 'linear-gradient(145deg, #161b2e, #0d1117)',
                        }}>
                        {/* Posición */}
                        <div className="flex items-center gap-4 px-5 py-4">
                            <div className="text-3xl font-black flex-shrink-0" style={{ width: 50, textAlign: 'center' }}>
                                {medals[i] || (
                                    <span style={{ color: '#64748b', fontFamily: "'Orbitron', monospace", fontSize: '1.2rem' }}>
                                        #{i + 1}
                                    </span>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <h3 className="text-lg font-bold capitalize" style={{ color: '#f1f5f9', fontFamily: "'Orbitron', monospace" }}>
                                    {p.nombre}
                                </h3>
                                <span className="text-xs" style={{ color: '#64748b' }}>
                                    Entrenador: {p.entrenador}
                                </span>
                            </div>

                            {/* Stats compactos */}
                            <div className="flex gap-3 flex-shrink-0">
                                <div className="text-center">
                                    <div className="text-xs" style={{ color: '#94a3b8' }}>NIV</div>
                                    <div className="text-sm font-bold" style={{ color: '#ffcb05' }}>{p.nivel}</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs" style={{ color: '#94a3b8' }}>ATK</div>
                                    <div className="text-sm font-bold" style={{ color: '#e3350d' }}>{p.ataque}</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs" style={{ color: '#94a3b8' }}>DEF</div>
                                    <div className="text-sm font-bold" style={{ color: '#3d7dca' }}>{p.defensa}</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs" style={{ color: '#94a3b8' }}>VEL</div>
                                    <div className="text-sm font-bold" style={{ color: '#51cf66' }}>{p.velocidad}</div>
                                </div>
                            </div>

                            {/* Puntuación total */}
                            <div className="flex-shrink-0 text-center px-4 py-2 rounded-xl"
                                style={{
                                    background: i === 0 ? 'rgba(255,203,5,0.15)' : 'rgba(61,125,202,0.1)',
                                    border: i === 0 ? '1px solid rgba(255,203,5,0.3)' : '1px solid rgba(61,125,202,0.2)',
                                }}>
                                <div className="text-xs" style={{ color: '#94a3b8' }}>Total</div>
                                <div className="text-lg font-black"
                                    style={{ color: i === 0 ? '#ffcb05' : '#3d7dca', fontFamily: "'Orbitron', monospace" }}>
                                    {p.puntuacion_total}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

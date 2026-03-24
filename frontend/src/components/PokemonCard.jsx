import { useState, useEffect } from 'react';
import { fetchPokemonImage } from '../services/api';

// Stat configuration
const STATS = [
    { key: 'nivel', label: 'Nivel', max: 100, color: '#ffcb05' },
    { key: 'ataque', label: 'Ataque', max: 255, color: '#e3350d' },
    { key: 'defensa', label: 'Defensa', max: 255, color: '#3d7dca' },
    { key: 'velocidad', label: 'Velocidad', max: 255, color: '#51cf66' },
];

// Normalize type name for CSS class
function typeClass(tipo) {
    return 'type-' + (tipo || 'normal')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function StatBar({ label, value, max, color }) {
    const pct = Math.min((value / max) * 100, 100);
    return (
        <div className="flex items-center gap-2" style={{ padding: '10px' }}>
            <span
                className="text-xs font-medium w-16 flex-shrink-0 text-right"
                style={{ color: '#94a3b8' }}
            >
                {label}
            </span>
            <div className="stat-bar-track flex-1">
                <div
                    className="stat-bar-fill"
                    style={{ width: `${pct}%`, background: color }}
                />
            </div>
            <span className="text-xs font-bold w-8 text-right" style={{ color }}>
                {value}
            </span>
        </div>
    );
}

export default function PokemonCard({ pokemon, index }) {
    const [imgSrc, setImgSrc] = useState(null);
    const [imgLoaded, setImgLoaded] = useState(false);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetchPokemonImage(pokemon.nombre).then(url => {
            if (!cancelled) setImgSrc(url);
        });
        return () => { cancelled = true; };
    }, [pokemon.nombre]);

    const tClass = typeClass(pokemon.tipo_principal);
    const delay = (index % 20) * 40; // staggered entrance

    return (
        <div
            className="animate-fade-in-up relative rounded-2xl overflow-hidden cursor-pointer select-none"
            style={{
                animationDelay: `${delay}ms`,
                animationFillMode: 'both',
                background: hovered
                    ? 'linear-gradient(145deg, #1e293b, #0f172a)'
                    : 'linear-gradient(145deg, #161b2e, #0d1117)',
                border: hovered
                    ? '1px solid rgba(61,125,202,0.5)'
                    : '1px solid rgba(255,255,255,0.06)',
                transform: hovered ? 'translateY(-6px) scale(1.02)' : 'translateY(0) scale(1)',
                boxShadow: hovered
                    ? '0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(61,125,202,0.15)'
                    : '0 4px 20px rgba(0,0,0,0.3)',
                transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            {/* ID badge */}
            <div
                className="absolute top-3 left-3 text-xs font-bold px-2 py-0.5 rounded-full z-10"
                style={{
                    background: 'rgba(0,0,0,0.5)',
                    color: '#64748b',
                    fontFamily: "'Orbitron', monospace",
                }}
            >
                #{String(pokemon.id).padStart(4, '0')}
            </div>

            {/* Type badge */}
            <div
                className={`absolute top-3 right-3 text-xs font-bold px-2 py-0.5 rounded-full z-10 text-white ${tClass}`}
            >
                {pokemon.tipo_principal}
            </div>

            {/* Image area */}
            <div
                className="relative flex items-center justify-center p-6"
                style={{
                    height: 220,
                    background: 'radial-gradient(circle at 50% 60%, rgba(61,125,202,0.08) 0%, transparent 70%)',
                }}
            >
                {!imgSrc ? (
                    <div
                        className="skeleton"
                        style={{ width: 140, height: 140, borderRadius: '50%' }}
                    />
                ) : (
                    <img
                        src={imgSrc}
                        alt={pokemon.nombre}
                        className={`transition-all duration-500 ${hovered ? 'animate-float' : ''}`}
                        style={{
                            height: 180,
                            width: 180,
                            objectFit: 'contain',
                            opacity: imgLoaded ? 1 : 0,
                            filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.6))',
                        }}
                        onLoad={() => setImgLoaded(true)}
                    />
                )}
            </div>

            {/* Content */}
            <div className="px-6 pb-8 pt-4 flex flex-col items-center w-full">
                {/* Name */}
                <h3
                    className="font-bold text-lg capitalize mb-6 text-center tracking-wide"
                    style={{ color: '#f1f5f9', fontFamily: "'Orbitron', monospace", fontSize: '1.2rem' }}
                >
                    {pokemon.nombre}
                </h3>

                {/* Stats */}
                <div className="flex flex-col w-full" style={{ padding: '10px' }}>
                    {STATS.map(s => (
                        <StatBar
                            key={s.key}
                            label={s.label}
                            value={pokemon[s.key]}
                            max={s.max}
                            color={s.color}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

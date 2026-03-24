import { useState } from 'react';

export default function Navbar({ onSearch, onTypeFilter, onLevelFilter, tipos }) {
    const [nombre, setNombre] = useState('');
    const [tipo, setTipo] = useState('');
    const [nivel, setNivel] = useState('');

    const handleNombre = (e) => {
        setNombre(e.target.value);
        onSearch(e.target.value);
    };

    const handleTipo = (e) => {
        setTipo(e.target.value);
        onTypeFilter(e.target.value);
    };

    const handleNivel = (e) => {
        setNivel(e.target.value);
        onLevelFilter(e.target.value);
    };

    const handleReset = () => {
        setNombre('');
        setTipo('');
        setNivel('');
        onSearch('');
        onTypeFilter('');
        onLevelFilter('');
    };

    return (
        <header className="sticky top-0 z-50">
            {/* Top bar */}
            <div
                style={{
                    background: 'linear-gradient(135deg, #0d0d1a 0%, #1a0a0a 100%)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px)',
                }}
            >
                <div className="w-full px-4 lg:px-8 xl:px-16 mx-auto py-6 flex flex-col items-center justify-center gap-6">
                    {/* Logo */}
                    <div className="flex flex-col items-center gap-3 text-center">
                        {/* Pokéball icon */}
                        <div
                            className="w-10 h-10 rounded-full border-2 border-white overflow-hidden flex-shrink-0 animate-pulse-glow"
                            style={{ borderColor: 'rgba(255,203,5,0.8)' }}
                        >
                            <div className="w-full h-1/2" style={{ background: '#e3350d' }} />
                            <div className="w-full h-px" style={{ background: '#ffcb05' }} />
                            <div className="w-full h-1/2" style={{ background: '#1a1a2e' }} />
                            <div
                                className="absolute"
                                style={{
                                    width: 12, height: 12,
                                    background: '#fff',
                                    borderRadius: '50%',
                                    border: '2px solid #ffcb05',
                                    top: '50%', left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                }}
                            />
                        </div>
                        <div>
                            <h1
                                className="font-black tracking-wider leading-none"
                                style={{
                                    fontFamily: "'Orbitron', monospace",
                                    fontSize: 'clamp(1rem, 3vw, 1.5rem)',
                                    background: 'linear-gradient(135deg, #ffcb05, #e3350d)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text',
                                }}
                            >
                                POKÉDEX 2026
                            </h1>
                            <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                                Base de datos MySQL
                            </p>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-3xl">
                        {/* Name search */}
                        <div className="relative">
                            <svg
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"
                                style={{ color: '#64748b' }}
                                fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Buscar por nombre..."
                                value={nombre}
                                onChange={handleNombre}
                                className="py-3 text-sm rounded-xl outline-none transition-all w-[320px] text-center"
                                style={{
                                    paddingLeft: '3rem',
                                    paddingRight: '1rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: '#f1f5f9',
                                }}
                                onFocus={e => e.target.style.borderColor = 'rgba(61,125,202,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                            />
                        </div>

                        {/* Type filter */}
                        <select
                            value={tipo}
                            onChange={handleTipo}
                            className="py-2 px-3 text-sm rounded-xl outline-none transition-all cursor-pointer"
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: tipo ? '#f1f5f9' : '#64748b',
                            }}
                        >
                            <option value="">Todos los tipos</option>
                            {tipos.map(t => (
                                <option key={t} value={t} style={{ background: '#1a1a2e' }}>{t}</option>
                            ))}
                        </select>

                        {/* Level filter */}
                        <input
                            type="number"
                            placeholder="Nivel exacto..."
                            value={nivel}
                            onChange={handleNivel}
                            min={1}
                            className="py-2 px-3 text-sm rounded-xl outline-none transition-all"
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: '#f1f5f9',
                                width: 140,
                            }}
                            onFocus={e => e.target.style.borderColor = 'rgba(61,125,202,0.6)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />

                        {/* Reset */}
                        {(nombre || tipo || nivel) && (
                            <button
                                onClick={handleReset}
                                className="py-2 px-3 text-sm rounded-xl font-medium transition-all"
                                style={{
                                    background: 'rgba(227,53,13,0.15)',
                                    border: '1px solid rgba(227,53,13,0.3)',
                                    color: '#e3350d',
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(227,53,13,0.25)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(227,53,13,0.15)'}
                            >
                                ✕ Limpiar
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

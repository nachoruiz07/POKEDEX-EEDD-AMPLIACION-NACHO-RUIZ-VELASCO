import { useState, useEffect } from 'react';

export default function TradeDesk({ onNotify }) {
    const [equipos, setEquipos] = useState({ usuario: [], npc: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedUsuario, setSelectedUsuario] = useState(null);
    const [selectedNpc, setSelectedNpc] = useState(null);
    const [trading, setTrading] = useState(false);

    useEffect(() => {
        loadEquipos();
    }, []);

    async function loadEquipos(refreshNpc = false) {
        setLoading(true);
        setError(null);
        try {
            const url = refreshNpc 
                ? 'http://localhost:3001/api/trade/equipos?refresh=true' 
                : 'http://localhost:3001/api/trade/equipos';
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                setEquipos(data.data);
            } else {
                throw new Error(data.message || 'Error al cargar equipos');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleTrade() {
        if (!selectedUsuario || !selectedNpc) return;
        setTrading(true);
        try {
            const res = await fetch('http://localhost:3001/api/trade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pokemonUsuarioId: selectedUsuario.id,
                    pokemonNpcId: selectedNpc.id
                })
            });
            const data = await res.json();
            if (data.success) {
                onNotify?.('¡Intercambio realizado con éxito! 🔄', 'success');
                setSelectedUsuario(null);
                setSelectedNpc(null);
                await loadEquipos();
            } else {
                onNotify?.(data.message || 'Error en el intercambio', 'error');
            }
        } catch (err) {
            onNotify?.(err.message, 'error');
        } finally {
            setTrading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
                <div className="pokeball-spinner" />
                <p style={{ fontFamily: "'Orbitron', monospace", color: '#ffcb05', opacity: 0.8 }}
                    className="text-base font-semibold tracking-widest uppercase">
                    Cargando mesa de intercambio...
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
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 py-8 md:py-12 animate-fade-in-up">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2 uppercase" style={{ color: '#ffcb05', fontFamily: "'Orbitron', monospace", textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                    Mesa de Intercambio
                </h2>
                <p className="text-sm border inline-block px-4 py-1 rounded w-auto mx-auto border-blue-500/30 text-blue-400 bg-blue-900/20">
                    Selecciona un Pokémon de tu equipo y uno del NPC para realizar un intercambio seguro.
                </p>
            </div>

            {/* Panel de Intercambio Central */}
            <div className="flex flex-col items-center justify-center mb-10 py-6 px-4 bg-gray-900/60 rounded-xl border border-gray-800 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 via-purple-900/20 to-red-900/20 pointer-events-none" />
                
                <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-3xl z-10 gap-8">
                    {/* Usuario Seleccionado */}
                    <div className="flex flex-col items-center flex-1 w-full p-4 rounded-xl border border-blue-500/20 bg-blue-900/10 min-h-[160px] justify-center transition-all">
                        {selectedUsuario ? (
                            <div className="text-center animate-fade-in">
                                <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${selectedUsuario.pokemon_id}.png`} alt={selectedUsuario.nombre} className="w-20 h-20 mb-2 object-contain mx-auto drop-shadow-md" />
                                <span className="block font-bold capitalize text-blue-300">{selectedUsuario.nombre}</span>
                                <span className="text-xs text-blue-400/70">Nv. {selectedUsuario.nivel}</span>
                            </div>
                        ) : (
                            <span className="text-blue-500/50 text-sm animate-pulse text-center">Selecciona tu<br/>Pokémon</span>
                        )}
                    </div>

                    {/* Botón Central */}
                    <div className="flex-shrink-0 relative">
                        <button 
                            onClick={handleTrade}
                            disabled={!selectedUsuario || !selectedNpc || trading}
                            className={`relative z-20 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-lg border-4 ${(!selectedUsuario || !selectedNpc || trading) ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-br from-yellow-400 to-yellow-600 border-yellow-300 text-yellow-950 hover:scale-105 hover:shadow-yellow-500/50 cursor-pointer active:scale-95'}`}
                            style={{ fontFamily: "'Orbitron', monospace" }}
                        >
                            <span className="text-2xl mb-1">{trading ? '⏳' : '🔄'}</span>
                            <span className="text-xs font-bold leading-none">TRADE</span>
                        </button>
                    </div>

                    {/* NPC Seleccionado */}
                    <div className="flex flex-col items-center flex-1 w-full p-4 rounded-xl border border-red-500/20 bg-red-900/10 min-h-[160px] justify-center transition-all">
                        {selectedNpc ? (
                            <div className="text-center animate-fade-in">
                                <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${selectedNpc.pokemon_id}.png`} alt={selectedNpc.nombre} className="w-20 h-20 mb-2 object-contain mx-auto drop-shadow-md" />
                                <span className="block font-bold capitalize text-red-300">{selectedNpc.nombre}</span>
                                <span className="text-xs text-red-400/70">Nv. {selectedNpc.nivel}</span>
                            </div>
                        ) : (
                            <span className="text-red-500/50 text-sm animate-pulse text-center">Selecciona un<br/>Pokémon (NPC)</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Columnas de Selección */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Columna Usuario */}
                <div className="bg-blue-950/10 rounded-2xl p-6 border border-blue-900/40">
                    <h3 className="text-lg font-bold mb-4 text-blue-400 flex items-center gap-2 border-b border-blue-900/50 pb-2">
                        <span>👤</span> Tu Equipo ({equipos.usuario.length})
                    </h3>
                    
                    {equipos.usuario.length === 0 ? (
                        <p className="text-gray-500 text-sm text-center py-10">No tienes Pokémon disponibles.</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {equipos.usuario.map(p => (
                                <div 
                                    key={p.id}
                                    onClick={() => setSelectedUsuario(p)}
                                    className={`relative p-3 rounded-lg border cursor-pointer transition-all hover:-translate-y-1 ${selectedUsuario?.id === p.id ? 'bg-blue-900/40 border-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.3)]' : 'bg-gray-900 border-gray-800 hover:border-blue-700/50 opacity-80 hover:opacity-100'}`}
                                >
                                    {selectedUsuario?.id === p.id && <div className="absolute top-2 right-2 text-blue-400 text-xs">✅</div>}
                                    <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.pokemon_id}.png`} alt={p.nombre} className="w-16 h-16 mx-auto object-contain drop-shadow" />
                                    <div className="text-center mt-2">
                                        <p className="text-xs font-bold text-gray-200 capitalize truncate">{p.nombre}</p>
                                        <p className="text-[10px] text-gray-500">Nv. {p.nivel}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Columna NPC */}
                <div className="bg-red-950/10 rounded-2xl p-6 border border-red-900/40">
                    <div className="flex justify-between items-center mb-4 border-b border-red-900/50 pb-2">
                        <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
                            <span>🤖</span> Equipo NPC ({equipos.npc.length})
                        </h3>
                        <button 
                            onClick={() => loadEquipos(true)}
                            className="flex items-center gap-1 text-xs bg-red-900/50 hover:bg-red-800 text-red-200 px-3 py-1.5 rounded transition-all active:scale-95"
                        >
                            <span className="text-sm">🔄</span> Renovar
                        </button>
                    </div>
                    
                    {equipos.npc.length === 0 ? (
                        <p className="text-gray-500 text-sm text-center py-10">El NPC no tiene Pokémon disponibles.</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {equipos.npc.map(p => (
                                <div 
                                    key={p.id}
                                    onClick={() => setSelectedNpc(p)}
                                    className={`relative p-3 rounded-lg border cursor-pointer transition-all hover:-translate-y-1 ${selectedNpc?.id === p.id ? 'bg-red-900/40 border-red-400 shadow-[0_0_15px_rgba(248,113,113,0.3)]' : 'bg-gray-900 border-gray-800 hover:border-red-700/50 opacity-80 hover:opacity-100'}`}
                                >
                                    {selectedNpc?.id === p.id && <div className="absolute top-2 right-2 text-red-400 text-xs">✅</div>}
                                    <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.pokemon_id}.png`} alt={p.nombre} className="w-16 h-16 mx-auto object-contain drop-shadow" />
                                    <div className="text-center mt-2">
                                        <p className="text-xs font-bold text-gray-200 capitalize truncate">{p.nombre}</p>
                                        <p className="text-[10px] text-gray-500">Nv. {p.nivel}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(0,0,0,0.2);
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.1);
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255,255,255,0.2);
                }
            `}</style>
        </div>
    );
}

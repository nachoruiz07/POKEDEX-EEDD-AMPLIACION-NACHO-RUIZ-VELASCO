import { useState, useEffect, useCallback, useRef } from 'react';
import './index.css';
import Navbar from './components/Navbar';
import PokemonGrid from './components/PokemonGrid';
import PokedexGlobal from './components/PokedexGlobal';
import MiEquipo from './components/MiEquipo';
import SalonFama from './components/SalonFama';
import BusquedaOptimizada from './components/BusquedaOptimizada';
import TradeDesk from './components/TradeDesk';
import { fetchPokemon } from './services/api';

// Definición de las pestañas de navegación
const TABS = [
  { id: 'db', label: '📊 Pokédex DB', icon: '📊' },
  { id: 'global', label: '🌍 Pokédex Global', icon: '🌍' },
  { id: 'equipo', label: '⚔️ Mi Equipo', icon: '⚔️' },
  { id: 'fama', label: '🏆 Salón de la Fama', icon: '🏆' },
  { id: 'busqueda', label: '🔍 Búsqueda', icon: '🔍' },
  { id: 'trade', label: '🔄 Intercambio', icon: '🔄' },
];

export default function App() {
  const [allPokemon, setAllPokemon] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('db');
  
  // Paginación para prevenir crasheo del navegador con +1000 elementos renderizados simultáneamente
  const [page, setPage] = useState(1);
  const PER_PAGE = 60;

  // Sistema de notificaciones (toast)
  const [toast, setToast] = useState(null);
  const toastTimeout = useRef(null);

  // Active filter state (debounced for nombre)
  const [filters, setFilters] = useState({ nombre: '', tipo: '', nivel: '' });
  const debounceRef = useRef(null);

  // Mostrar notificación toast
  function showToast(message, type = 'success') {
    setToast({ message, type });
    clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(null), 3500);
  }

  // Load all pokemon on mount
  useEffect(() => {
    loadPokemon({});
  }, []);

  async function loadPokemon(params) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPokemon(params);
      setAllPokemon(data);
      setFiltered(data);
      // Extract unique types
      const uniqueTypes = [...new Set(data.map(p => p.tipo_principal).filter(Boolean))].sort();
      setTipos(uniqueTypes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Apply filters client-side for instant response, then refetch for server-side if needed
  const applyFilters = useCallback((newFilters) => {
    const { nombre, tipo, nivel } = newFilters;
    let result = allPokemon;

    if (nombre.trim()) {
      const q = nombre.trim().toLowerCase();
      result = result.filter(p => p.nombre.toLowerCase().includes(q));
    }
    if (tipo) {
      result = result.filter(p => p.tipo_principal === tipo);
    }
    if (nivel) {
      const n = parseInt(nivel);
      if (!isNaN(n)) result = result.filter(p => p.nivel === n);
    }
    setFiltered(result);
    setPage(1); // Reiniciar pagina al filtrar
  }, [allPokemon]);

  const handleSearch = (nombre) => {
    const newF = { ...filters, nombre };
    setFilters(newF);
    // Debounce
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applyFilters(newF), 250);
  };

  const handleTypeFilter = (tipo) => {
    const newF = { ...filters, tipo };
    setFilters(newF);
    applyFilters(newF);
  };

  const handleLevelFilter = (nivel) => {
    const newF = { ...filters, nivel };
    setFilters(newF);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applyFilters(newF), 300);
  };

  // Re-apply when allPokemon changes
  useEffect(() => {
    applyFilters(filters);
  }, [allPokemon]); // eslint-disable-line

  const totalShown = filtered.length;
  const hasFilters = filters.nombre || filters.tipo || filters.nivel;
  
  const totalPages = Math.ceil(totalShown / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Toast de notificación */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          <span>{toast.type === 'success' ? '✅' : toast.type === 'evolution' ? '✨' : '❌'}</span>
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>
      )}

      <Navbar
        onSearch={handleSearch}
        onTypeFilter={handleTypeFilter}
        onLevelFilter={handleLevelFilter}
        tipos={tipos}
      />

      {/* Pestañas de navegación */}
      <nav className="tab-nav">
        <div className="tab-container">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab-btn ${activeTab === tab.id ? 'tab-active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="w-full px-4 lg:px-8 xl:px-16 mx-auto py-8">
        {/* Pestaña: Pokédex DB (vista original) */}
        {activeTab === 'db' && (
          <>
            {/* Stats bar */}
            {!loading && !error && (
              <div className="flex justify-between items-end w-full max-w-[1500px] mb-8 mx-auto flex-wrap gap-4 mt-4">
                 <div>
                    <h2
                        className="text-sm font-semibold tracking-widest uppercase mb-2"
                        style={{ color: '#64748b', fontFamily: "'Orbitron', monospace" }}
                    >
                        {hasFilters
                          ? `${totalShown} resultado${totalShown !== 1 ? 's' : ''} encontrado${totalShown !== 1 ? 's' : ''}`
                          : `${totalShown} Pokémon en la base de datos`
                        }
                    </h2>
                    <div
                        className="text-xs font-medium px-4 py-1.5 rounded-full inline-block"
                        style={{
                            background: 'rgba(61,125,202,0.1)',
                            border: '1px solid rgba(61,125,202,0.2)',
                            color: '#3d7dca',
                            fontFamily: "'Orbitron', monospace",
                        }}
                    >
                        MySQL → Node.js → React
                    </div>
                </div>
                
                {/* Paginación */}
                {totalPages > 1 && (
                    <div className="flex gap-2">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="px-4 py-2 rounded font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                background: '#1a1a2e', color: '#ffcb05', border: '2px solid #3d7dca',
                            }}
                        >
                            &larr; Anterior
                        </button>
                        <button
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                            className="px-4 py-2 rounded font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                background: '#3d7dca', color: '#ffcb05', border: '2px solid #3d7dca',
                            }}
                        >
                            Siguiente &rarr;
                        </button>
                    </div>
                )}
              </div>
            )}

            <PokemonGrid
              pokemon={paginated}
              loading={loading}
              error={error}
            />
          </>
        )}

        {/* Pestaña: Pokédex Global (1000 Pokémon PokeAPI) */}
        {activeTab === 'global' && (
          <PokedexGlobal onNotify={showToast} />
        )}

        {/* Pestaña: Mi Equipo */}
        {activeTab === 'equipo' && (
          <MiEquipo onNotify={showToast} />
        )}

        {/* Pestaña: Salón de la Fama */}
        {activeTab === 'fama' && (
          <SalonFama />
        )}

        {/* Pestaña: Búsqueda Optimizada */}
        {activeTab === 'busqueda' && (
          <BusquedaOptimizada />
        )}

        {/* Pestaña: Intercambio */}
        {activeTab === 'trade' && (
          <TradeDesk onNotify={showToast} />
        )}
      </main>

      {/* Footer */}
      <footer
        className="text-center py-6 mt-8 text-xs"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.04)',
          color: '#334155',
        }}
      >
        Pokédex 2026 · Datos desde MySQL · Imágenes via{' '}
        <a
          href="https://pokeapi.co"
          target="_blank"
          rel="noreferrer"
          style={{ color: '#3d7dca' }}
        >
          PokeAPI
        </a>
      </footer>
    </div>
  );
}

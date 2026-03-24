import PokemonCard from './PokemonCard';
import LoadingSpinner from './LoadingSpinner';

export default function PokemonGrid({ pokemon, loading, error }) {
    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div
                    className="text-6xl"
                    style={{ filter: 'grayscale(1) opacity(0.5)' }}
                >
                    ⚠️
                </div>
                <h2
                    className="text-xl font-bold"
                    style={{ color: '#e3350d' }}
                >
                    Error de conexión
                </h2>
                <p className="text-sm max-w-md text-center" style={{ color: '#64748b' }}>
                    {error}
                </p>
                <p className="text-xs" style={{ color: '#475569' }}>
                    Asegúrate de que el backend esté corriendo en{' '}
                    <span style={{ color: '#3d7dca' }}>http://localhost:3001</span>
                </p>
            </div>
        );
    }

    if (pokemon.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="text-6xl" style={{ opacity: 0.4 }}>🔍</div>
                <h2 className="text-xl font-bold" style={{ color: '#f1f5f9' }}>
                    No se encontraron Pokémon
                </h2>
                <p className="text-sm" style={{ color: '#64748b' }}>
                    Prueba con otros filtros o limpia la búsqueda
                </p>
            </div>
        );
    }

    return (
        <div
            className="grid gap-8 w-full"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}
        >
            {pokemon.map((p, i) => (
                <div key={p.id} className="w-full flex justify-center">
                    <div className="w-full max-w-[340px]">
                        <PokemonCard pokemon={p} index={i} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function LoadingSpinner({ message = 'Cargando Pokémon...' }) {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-6">
            {/* Animated pokéball */}
            <div className="relative w-20 h-20">
                <div
                    className="w-20 h-20 rounded-full border-4 border-white overflow-hidden"
                    style={{
                        borderColor: 'rgba(255,203,5,0.6)',
                        animation: 'spin 1.2s linear infinite',
                    }}
                >
                    <div className="w-full h-1/2" style={{ background: '#e3350d' }} />
                    <div className="w-full" style={{ height: 3, background: '#ffcb05' }} />
                    <div className="w-full h-1/2" style={{ background: '#1a1a2e' }} />
                </div>
                <div
                    className="absolute rounded-full"
                    style={{
                        width: 18, height: 18,
                        background: '#fff',
                        border: '3px solid #ffcb05',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 2,
                    }}
                />
            </div>
            <p
                className="text-base font-semibold tracking-widest uppercase"
                style={{
                    fontFamily: "'Orbitron', monospace",
                    color: '#ffcb05',
                    opacity: 0.8,
                }}
            >
                {message}
            </p>
        </div>
    );
}

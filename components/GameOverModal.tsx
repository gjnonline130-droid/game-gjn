import React from 'react';

interface GameOverModalProps {
    isOpen: boolean;
    moves: number;
    time: number;
    timeUp?: boolean;
    onPlayAgain: () => void;
    onStartOver: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ isOpen, moves, time, timeUp, onPlayAgain, onStartOver }) => {
    if (!isOpen) return null;

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity duration-300"
            onClick={onPlayAgain}
        >
            <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center border border-slate-700 transform transition-all scale-95 opacity-0 animate-fade-in-scale"
                 onClick={e => e.stopPropagation()}
                 style={{ animation: 'fade-in-scale 0.3s ease-out forwards' }}
            >
                {timeUp ? (
                     <>
                        <h2 className="text-3xl font-bold text-amber-400 mb-2">
                            Waktu Habis!
                        </h2>
                        <p className="text-slate-300 text-lg mb-6">
                            Anda tidak berhasil menemukan semua pasangan tepat waktu.
                        </p>
                    </>
                ) : (
                    <>
                        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-500 mb-2">
                            Selamat!
                        </h2>
                        <p className="text-slate-300 text-lg mb-2">
                            Anda menemukan semua pasangan dalam <span className="font-bold text-white">{moves}</span> langkah.
                        </p>
                        <p className="text-slate-300 text-lg mb-6">
                            Waktu Selesai: <span className="font-bold text-white">{formatTime(time)}</span>
                        </p>
                    </>
                )}
                <div className="flex flex-col gap-3">
                    <button
                        onClick={onPlayAgain}
                        className="w-full px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg shadow-lg hover:bg-emerald-500 transition-all duration-300 transform hover:scale-105"
                    >
                        Main Lagi
                    </button>
                    <button
                        onClick={onStartOver}
                        className="w-full px-6 py-3 bg-cyan-600 text-white font-semibold rounded-lg shadow-lg hover:bg-cyan-500 transition-all duration-300"
                    >
                        Ganti Gambar & Mulai Baru
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fade-in-scale {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default GameOverModal;
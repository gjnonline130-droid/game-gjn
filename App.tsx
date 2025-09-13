import React, { useState, useEffect, useCallback } from 'react';
import { CardState, GameState } from './types';
import { shuffle } from './utils/shuffle';
import GameBoard from './components/GameBoard';
import ImageUploader from './components/ImageUploader';
import GameOverModal from './components/GameOverModal';
import { UploadIcon, SaveIcon, TrashIcon } from './components/Icons';

const GAME_LEVELS = [
    { name: 'Sangat Mudah', size: 6, pairs: 3, grid: 'grid-cols-3' },
    { name: 'Mudah', size: 8, pairs: 4, grid: 'grid-cols-4' },
    { name: 'Sedang', size: 12, pairs: 6, grid: 'grid-cols-4' },
    { name: 'Sulit', size: 16, pairs: 8, grid: 'grid-cols-4' },
    { name: 'Pakar', size: 20, pairs: 10, grid: 'grid-cols-5' },
    { name: 'Mustahil', size: 24, pairs: 12, grid: 'grid-cols-6' },
];

const TIME_LIMITS = [
    { name: 'Tanpa Batas', value: 0 },
    { name: '1 Menit', value: 60 },
    { name: '3 Menit', value: 180 },
    { name: '5 Menit', value: 300 },
];

const App: React.FC = () => {
    const [gameState, setGameState] = useState<GameState>('setup');
    const [images, setImages] = useState<string[]>([]);
    const [cards, setCards] = useState<CardState[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [matchedPairs, setMatchedPairs] = useState(0);
    const [gridSize, setGridSize] = useState(8);
    const [gridClass, setGridClass] = useState('grid-cols-4');
    const [templateName, setTemplateName] = useState('');
    const [templates, setTemplates] = useState<Record<string, string[]>>({});
    const [startTime, setStartTime] = useState<number | null>(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [timeLimit, setTimeLimit] = useState<number>(0); // 0 for unlimited
    const [timeUp, setTimeUp] = useState(false);
    const [customTime, setCustomTime] = useState({ minutes: '', seconds: '' });

    useEffect(() => {
        try {
            const savedTemplates = localStorage.getItem('memoryGameTemplates');
            if (savedTemplates) {
                setTemplates(JSON.parse(savedTemplates));
            }
        } catch (error) {
            console.error("Gagal memuat template dari localStorage", error);
        }
    }, []);

    useEffect(() => {
        let interval: ReturnType<typeof setTimeout> | null = null;
        if (gameState === 'playing' && startTime) {
            interval = setInterval(() => {
                const currentElapsedTime = Math.floor((Date.now() - startTime) / 1000);
                setElapsedTime(currentElapsedTime);
                
                if (timeLimit > 0 && currentElapsedTime >= timeLimit) {
                    setTimeUp(true);
                    setGameState('finished');
                    if(interval) clearInterval(interval);
                }
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [gameState, startTime, timeLimit]);
    
    const handleImageUpload = (files: FileList | null) => {
        if (!files) return;
        
        const imagePromises = Array.from(files).map(file => {
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target?.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        });

        Promise.all(imagePromises).then(base64Images => {
            setImages(base64Images); // Mengganti gambar yang ada, bukan menambahkan
        });
    };
    
    const startGame = (level: { size: number, pairs: number, grid: string }) => {
        if (images.length < level.pairs) {
            alert(`Harap unggah atau muat setidaknya ${level.pairs} gambar untuk level ini.`);
            return;
        }

        setGridSize(level.size);
        setGridClass(level.grid);
        setMoves(0);
        setMatchedPairs(0);
        setFlippedIndices([]);
        setElapsedTime(0);
        setTimeUp(false);
        setStartTime(Date.now());

        const selectedImages = shuffle(images).slice(0, level.pairs);
        const gameCards = [...selectedImages, ...selectedImages]
            .map((imageUrl, index) => {
                const imageId = selectedImages.findIndex(img => img === imageUrl);
                return {
                    id: index,
                    imageId: imageId,
                    imageUrl,
                    isFlipped: false,
                    isMatched: false,
                };
            });
        
        setCards(shuffle(gameCards));
        setGameState('playing');
    };

    const startOver = () => {
        setGameState('setup');
        setImages([]);
        setCards([]);
        setTemplateName('');
        setElapsedTime(0);
        setStartTime(null);
        setTimeUp(false);
    };

    const returnToLevelSelect = () => {
        setGameState('setup');
        setCards([]);
        setMatchedPairs(0);
        setFlippedIndices([]);
        setMoves(0);
        setElapsedTime(0);
        setStartTime(null);
        setTimeUp(false);
    };

    const checkMatch = useCallback(() => {
        if (flippedIndices.length !== 2) return;

        setMoves(prev => prev + 1);
        const [firstIndex, secondIndex] = flippedIndices;
        const firstCard = cards[firstIndex];
        const secondCard = cards[secondIndex];

        if (firstCard.imageId === secondCard.imageId) {
            setCards(prevCards => prevCards.map(card => 
                (card.id === firstCard.id || card.id === secondCard.id)
                ? { ...card, isMatched: true }
                : card
            ));
            setMatchedPairs(prev => prev + 1);
            setFlippedIndices([]);
        } else {
            setTimeout(() => {
                setCards(prevCards => prevCards.map((card, index) => 
                    (index === firstIndex || index === secondIndex)
                    ? { ...card, isFlipped: false }
                    : card
                ));
                setFlippedIndices([]);
            }, 1000);
        }
    }, [flippedIndices, cards]);

    useEffect(() => {
        checkMatch();
    }, [checkMatch]);

    useEffect(() => {
        if (matchedPairs > 0 && matchedPairs === gridSize / 2) {
             setTimeout(() => setGameState('finished'), 500);
        }
    }, [matchedPairs, gridSize]);
    
    const handleCardClick = (index: number) => {
        if (flippedIndices.length >= 2 || cards[index].isFlipped || cards[index].isMatched) {
            return;
        }
        
        setCards(prevCards => prevCards.map((card, i) =>
            i === index ? { ...card, isFlipped: true } : card
        ));
        setFlippedIndices(prev => [...prev, index]);
    };

    const handleSaveTemplate = () => {
        const trimmedName = templateName.trim();
        if (!trimmedName) {
            alert('Harap masukkan nama untuk template Anda.');
            return;
        }
        if (images.length === 0) {
            alert('Tidak ada gambar untuk disimpan.');
            return;
        }
        if (templates[trimmedName]) {
            if (!window.confirm(`Template dengan nama "${trimmedName}" sudah ada. Apakah Anda ingin menimpanya?`)) {
                return;
            }
        }

        const newTemplates = { ...templates, [trimmedName]: images };
        setTemplates(newTemplates);
        try {
            localStorage.setItem('memoryGameTemplates', JSON.stringify(newTemplates));
            setTemplateName('');
            alert('Template berhasil disimpan!');
        } catch (error) {
            console.error("Gagal menyimpan template ke localStorage", error);
            alert('Gagal menyimpan template.');
        }
    };

    const handleLoadTemplate = (name: string) => {
        const templateImages = templates[name];
        if (templateImages) {
            setImages(templateImages);
        }
    };

    const handleDeleteTemplate = (name: string) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus template "${name}"?`)) {
            const newTemplates = Object.fromEntries(
                Object.entries(templates).filter(([key]) => key !== name)
            );
    
            setTemplates(newTemplates);
            try {
                localStorage.setItem('memoryGameTemplates', JSON.stringify(newTemplates));
            } catch (error) {
                console.error("Gagal memperbarui template di localStorage", error);
                alert('Gagal menghapus template.');
            }
        }
    };

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        
        if (parseInt(value, 10) < 0) {
            return;
        }

        const newCustomTime = { ...customTime, [name]: value };
        setCustomTime(newCustomTime);

        const minutes = parseInt(newCustomTime.minutes, 10) || 0;
        const seconds = parseInt(newCustomTime.seconds, 10) || 0;

        setTimeLimit(minutes * 60 + seconds);
    };

    const handlePresetTimeClick = (value: number) => {
        setTimeLimit(value);
        setCustomTime({ minutes: '', seconds: '' });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
            <header className="w-full max-w-4xl text-center mb-6">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-500">
                    Game Memori Gambar Kustom
                </h1>
                <p className="text-slate-400 mt-2">Unggah gambar Anda, pilih level, dan uji memori Anda!</p>
            </header>

            <main className="w-full max-w-4xl p-4 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl backdrop-blur-sm border border-slate-700">
                {gameState === 'setup' && (
                    <div className="flex flex-col items-center">
                        <ImageUploader onImageUpload={handleImageUpload} />
                        
                        <div className="mt-6 w-full max-w-3xl">
                           <h3 className="text-lg font-semibold text-slate-300 mb-2 text-center">Gambar yang Diunggah: {images.length}</h3>
                           <div className="flex flex-wrap gap-4 justify-center p-4 bg-slate-900/50 rounded-lg min-h-[100px]">
                               {images.length === 0 ? (
                                   <div className="flex flex-col items-center text-slate-500">
                                       <UploadIcon className="w-10 h-10 mb-2"/>
                                       <span>Gambar Anda akan muncul di sini.</span>
                                   </div>
                               ) : images.map((src, index) => (
                                   <img key={index} src={src} alt={`upload-preview-${index}`} className="w-20 h-20 rounded-md object-cover shadow-md" />
                               ))}
                           </div>
                        </div>

                        {images.length > 0 && (
                            <>
                                <div className="mt-6 w-full max-w-md p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                                    <h3 className="text-lg font-semibold text-slate-200 mb-3 text-center">Simpan Set Gambar Ini</h3>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={templateName}
                                            onChange={(e) => setTemplateName(e.target.value)}
                                            placeholder="Nama Template (mis. 'Keluarga')"
                                            className="flex-grow bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                        <button
                                            onClick={handleSaveTemplate}
                                            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-500 transition-all duration-300 flex items-center gap-2"
                                        >
                                            <SaveIcon className="w-5 h-5" />
                                            Simpan
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="mt-6 w-full max-w-2xl p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                                    <h3 className="text-lg font-semibold text-slate-200 mb-3 text-center">Pengaturan Waktu</h3>
                                    <div className="flex justify-center items-center gap-2 flex-wrap">
                                        {TIME_LIMITS.map(limit => (
                                            <button
                                                key={limit.name}
                                                onClick={() => handlePresetTimeClick(limit.value)}
                                                className={`px-4 py-2 font-semibold rounded-lg shadow-md transition-all duration-300 ${timeLimit === limit.value && customTime.minutes === '' && customTime.seconds === '' ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                                            >
                                                {limit.name}
                                            </button>
                                        ))}
                                        <div className="flex items-center gap-2 p-2 bg-slate-700 rounded-lg">
                                            <input
                                                type="number"
                                                name="minutes"
                                                value={customTime.minutes}
                                                onChange={handleCustomTimeChange}
                                                placeholder="Menit"
                                                className="w-24 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-center placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                                min="0"
                                            />
                                            <input
                                                type="number"
                                                name="seconds"
                                                value={customTime.seconds}
                                                onChange={handleCustomTimeChange}
                                                placeholder="Detik"
                                                className="w-24 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-center placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                                min="0"
                                                max="59"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="mt-8 w-full border-t border-slate-700 pt-8">
                            <h3 className="text-xl font-semibold text-slate-200 mb-4 text-center">Template Tersimpan</h3>
                            {Object.keys(templates).length === 0 ? (
                                <p className="text-slate-500 text-center">Anda belum menyimpan template.</p>
                            ) : (
                                <div className="space-y-3 max-w-2xl mx-auto">
                                    {Object.entries(templates).map(([name, templateImages]) => (
                                        <div key={name} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                                            <span className="font-medium text-slate-200">{name} ({templateImages.length} gambar)</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleLoadTemplate(name)} className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded-lg shadow-md hover:bg-cyan-500 transition-all duration-300 text-sm">
                                                    Gunakan
                                                </button>
                                                <button onClick={() => handleDeleteTemplate(name)} className="p-2 bg-rose-600 text-white rounded-lg shadow-md hover:bg-rose-500 transition-all duration-300">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        {images.length > 0 && (
                            <div className="mt-8 w-full text-center border-t border-slate-700 pt-8">
                               <h3 className="text-xl font-semibold text-slate-200 mb-4">Pilih Level</h3>
                               <div className="flex flex-wrap justify-center gap-4">
                                   {GAME_LEVELS.map(level => (
                                       <button 
                                           key={level.name}
                                           onClick={() => startGame(level)}
                                           disabled={images.length < level.pairs}
                                           className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg shadow-lg hover:bg-emerald-500 transition-all duration-300 transform hover:scale-105 disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">
                                           {level.name} ({level.pairs} pasang)
                                           {images.length < level.pairs && <span className="block text-xs font-normal">({level.pairs - images.length} gambar lagi)</span>}
                                       </button>
                                   ))}
                               </div>
                            </div>
                        )}
                    </div>
                )}
                
                {gameState === 'playing' && (
                   <div>
                       <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                           <div className="flex gap-x-6 gap-y-2 flex-wrap">
                               <p className="text-xl sm:text-2xl font-bold text-slate-200">Langkah: <span className="text-cyan-400">{moves}</span></p>
                               <p className="text-xl sm:text-2xl font-bold text-slate-200">
                                   Waktu: 
                                   <span className="text-cyan-400">
                                        {timeLimit > 0 ? formatTime(timeLimit - elapsedTime) : formatTime(elapsedTime)}
                                   </span>
                                </p>
                           </div>
                       </div>
                       <GameBoard cards={cards} onCardClick={handleCardClick} gridClass={gridClass} />
                   </div>
                )}

                <GameOverModal 
                    isOpen={gameState === 'finished'}
                    moves={moves}
                    time={elapsedTime}
                    timeUp={timeUp}
                    onPlayAgain={returnToLevelSelect}
                    onStartOver={startOver}
                />
            </main>
        </div>
    );
};

export default App;

import React, { useState } from 'react';
import { VocabCard } from '../types';
import { marked } from 'marked';

interface FlashcardDeckProps {
    cards: VocabCard[];
    onClose: () => void;
}

const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ cards, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    if (cards.length === 0) return null;

    const currentCard = cards[currentIndex];

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % cards.length);
        }, 200);
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
        }, 200);
    };

    const handleFlip = () => {
        setIsFlipped(!isFlipped);
    };

    return (
        <div className="absolute inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center p-6 backdrop-blur-sm animate-fade-in">
            {/* Header / Close */}
            <div className="absolute top-6 right-6 z-20">
                 <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors bg-slate-800 rounded-full p-2">✕ Close Deck</button>
            </div>

            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Flashcard Study Mode</h2>
                <p className="text-indigo-400 font-medium">Card {currentIndex + 1} of {cards.length}</p>
            </div>

            {/* CARD CONTAINER */}
            <div 
                className="relative w-full max-w-2xl h-96 cursor-pointer group perspective-1000"
                onClick={handleFlip}
            >
                <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
                    
                    {/* FRONT */}
                    <div className="absolute inset-0 w-full h-full bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center justify-center backface-hidden border-b-4 border-indigo-600">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Term</span>
                        <h3 className="text-4xl md:text-5xl font-extrabold text-slate-900 text-center leading-tight">
                            {currentCard.term}
                        </h3>
                        <p className="mt-8 text-xs text-slate-400 font-medium">(Click to Flip)</p>
                    </div>

                    {/* BACK */}
                    <div className="absolute inset-0 w-full h-full bg-slate-800 rounded-3xl shadow-2xl p-10 flex flex-col items-center justify-center backface-hidden rotate-y-180 border-b-4 border-teal-500 overflow-y-auto custom-scroll">
                        <span className="text-xs font-bold text-teal-400 uppercase tracking-widest mb-4">Definition & Context</span>
                        <div 
                            className="prose prose-invert prose-sm text-center max-w-none"
                            dangerouslySetInnerHTML={{ __html: marked.parse(currentCard.definition) }}
                        />
                    </div>
                </div>
            </div>

            {/* CONTROLS */}
            <div className="flex items-center gap-8 mt-10">
                <button 
                    onClick={handlePrev}
                    className="w-14 h-14 rounded-full bg-slate-800 border border-slate-600 text-white flex items-center justify-center hover:bg-slate-700 hover:scale-110 transition-all shadow-lg"
                >
                    ←
                </button>
                
                <div className="h-1 w-64 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-300" 
                        style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                    />
                </div>

                <button 
                    onClick={handleNext}
                    className="w-14 h-14 rounded-full bg-indigo-600 border border-indigo-500 text-white flex items-center justify-center hover:bg-indigo-500 hover:scale-110 transition-all shadow-lg shadow-indigo-500/30"
                >
                    →
                </button>
            </div>
            
            <style>{`
                .perspective-1000 { perspective: 1000px; }
                .transform-style-3d { transform-style: preserve-3d; }
                .backface-hidden { backface-visibility: hidden; }
                .rotate-y-180 { transform: rotateY(180deg); }
            `}</style>
        </div>
    );
};

export default FlashcardDeck;
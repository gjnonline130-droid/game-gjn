
import React from 'react';
import { CardState } from '../types';
import { QuestionMarkIcon } from './Icons';

interface CardProps {
    card: CardState;
    onClick: () => void;
}

const Card: React.FC<CardProps> = ({ card, onClick }) => {
    const { isFlipped, isMatched, imageUrl } = card;

    const cardStyles = `w-full h-full rounded-lg shadow-lg transition-transform duration-500 cursor-pointer [transform-style:preserve-3d]`;
    const flippedStyles = isFlipped || isMatched ? '[transform:rotateY(180deg)]' : '';

    return (
        <div className="aspect-square [perspective:1000px]" onClick={onClick}>
            <div className={`${cardStyles} ${flippedStyles}`}>
                {/* Card Back */}
                <div className="absolute w-full h-full bg-slate-700 rounded-lg flex items-center justify-center [backface-visibility:hidden]">
                    <QuestionMarkIcon className="w-1/2 h-1/2 text-cyan-400 opacity-50"/>
                </div>
                {/* Card Front */}
                <div className="absolute w-full h-full bg-slate-600 rounded-lg [transform:rotateY(180deg)] [backface-visibility:hidden]">
                    <img 
                        src={imageUrl} 
                        alt="memory card" 
                        className={`w-full h-full object-cover rounded-lg ${isMatched ? 'opacity-50' : ''}`} 
                    />
                    {isMatched && (
                        <div className="absolute inset-0 bg-emerald-500/50 flex items-center justify-center rounded-lg">
                             <svg className="w-1/2 h-1/2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Card;

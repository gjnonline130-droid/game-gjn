
import React from 'react';
import Card from './Card';
import { CardState } from '../types';

interface GameBoardProps {
    cards: CardState[];
    onCardClick: (index: number) => void;
    gridClass: string;
}

const GameBoard: React.FC<GameBoardProps> = ({ cards, onCardClick, gridClass }) => {
    return (
        <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
            {cards.map((card, index) => (
                <Card 
                    key={card.id}
                    card={card}
                    onClick={() => onCardClick(index)}
                />
            ))}
        </div>
    );
};

export default GameBoard;

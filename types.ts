
export interface CardState {
  id: number;
  imageId: number;
  imageUrl: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export type GameState = 'setup' | 'playing' | 'finished';

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export interface Card {
  id: string;
  suit: Suit | 'joker';
  rank: number; // 1=Ace, 2-10, 11=J, 12=Q, 13=K, 0=Joker
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  hasLaidDown: boolean;
}

export interface Meld {
  id: string;
  cards: Card[];
  type: 'sequence' | 'set';
  ownerIds: string[];
}

export type Phase = 'draw' | 'play' | 'discard';
export type RoomStatus = 'lobby' | 'playing' | 'round-over' | 'game-over';

export interface GameState {
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  melds: Meld[];
  currentPlayerIndex: number;
  phase: Phase;
  round: number;
  scores: Record<string, number>;
  roundOver: boolean;
  roundWinner: string | null;
  roundScores: Record<string, number>;
}

export interface Room {
  code: string;
  hostId: string;
  status: RoomStatus;
  players: { id: string; name: string }[];
  game: GameState | null;
  lastActivity: number;
}

export type ActionType =
  | 'draw-pile'
  | 'draw-discard'
  | 'first-laydown'
  | 'meld'
  | 'lay-off'
  | 'swap-joker'
  | 'discard'
  | 'done';

export interface GameAction {
  type: ActionType;
  playerId: string;
  cardIds?: string[];
  meldGroups?: string[][]; // For first-laydown: array of card ID arrays (one per meld)
  meldId?: string;
  jokerIndex?: number;
}

export interface PlayerView {
  hand: Card[];
  melds: Meld[];
  discardTop: Card | null;
  drawCount: number;
  currentPlayerId: string;
  phase: Phase;
  players: {
    id: string;
    name: string;
    cardCount: number;
    hasLaidDown: boolean;
  }[];
  scores: Record<string, number>;
  round: number;
  roundOver: boolean;
  roundWinner: string | null;
  roundScores: Record<string, number>;
  gameOver: boolean;
  gameWinner: string | null;
}

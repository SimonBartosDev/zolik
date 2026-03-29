import { Suit } from './types';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

export const RANK_NAMES: Record<number, string> = {
  0: 'Joker',
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
};

export const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
  joker: '★',
};

export const SUIT_COLORS: Record<string, string> = {
  hearts: 'red',
  diamonds: 'red',
  clubs: 'black',
  spades: 'black',
  joker: 'purple',
};

export function cardPoints(rank: number): number {
  if (rank === 0) return 50; // Joker
  if (rank === 1) return 15; // Ace
  if (rank >= 11) return 10; // J, Q, K
  return rank; // 2-10
}

export function handSize(playerCount: number): number {
  if (playerCount <= 3) return 15;
  if (playerCount <= 5) return 13;
  return 11;
}

export const FIRST_LAYDOWN_MIN_POINTS = 51;
export const GAME_OVER_SCORE = 500;

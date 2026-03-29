import { Card, Suit } from './types';
import { SUITS, RANKS } from './constants';

export function createDeck(): Card[] {
  const cards: Card[] = [];

  // Two standard decks
  for (let copy = 0; copy < 2; copy++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        cards.push({
          id: `${suit[0]}${rank}_${copy}`,
          suit: suit as Suit,
          rank,
        });
      }
    }
  }

  // 4 jokers
  for (let i = 0; i < 4; i++) {
    cards.push({
      id: `joker_${i}`,
      suit: 'joker',
      rank: 0,
    });
  }

  return cards;
}

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

import { Card, Meld } from './types';
import { cardPoints, FIRST_LAYDOWN_MIN_POINTS } from './constants';

export function isJoker(card: Card): boolean {
  return card.suit === 'joker';
}

function meldPoints(cards: Card[]): number {
  return cards.reduce((sum, c) => sum + (isJoker(c) ? 0 : cardPoints(c.rank)), 0);
}

function estimateJokerPoints(cards: Card[], type: 'sequence' | 'set'): number {
  if (type === 'set') {
    const realRank = cards.find(c => !isJoker(c))?.rank;
    if (!realRank) return 0;
    return cards.reduce((sum, c) => sum + (isJoker(c) ? cardPoints(realRank) : cardPoints(c.rank)), 0);
  }

  // For sequences, figure out what ranks the jokers fill
  const realCards = cards.filter(c => !isJoker(c));
  if (realCards.length === 0) return 0;

  const suit = realCards[0].suit;
  const sorted = realCards.sort((a, b) => a.rank - b.rank);

  let totalPoints = 0;
  let currentRank = sorted[0].rank;
  let jokerIdx = 0;
  const jokers = cards.filter(c => isJoker(c));

  for (const card of sorted) {
    while (currentRank < card.rank && jokerIdx < jokers.length) {
      totalPoints += cardPoints(currentRank);
      currentRank++;
      jokerIdx++;
    }
    totalPoints += cardPoints(card.rank);
    currentRank = card.rank + 1;
  }
  // Trailing jokers
  while (jokerIdx < jokers.length) {
    totalPoints += cardPoints(currentRank);
    currentRank++;
    jokerIdx++;
  }

  return totalPoints;
}

export function isValidSequence(cards: Card[]): { valid: boolean; points: number } {
  if (cards.length < 3) return { valid: false, points: 0 };

  const jokers = cards.filter(c => isJoker(c));
  const realCards = cards.filter(c => !isJoker(c));

  if (realCards.length < 2) return { valid: false, points: 0 };

  // All real cards must be the same suit
  const suit = realCards[0].suit;
  if (!realCards.every(c => c.suit === suit)) return { valid: false, points: 0 };

  // No duplicate ranks among real cards
  const ranks = realCards.map(c => c.rank);
  if (new Set(ranks).size !== ranks.length) return { valid: false, points: 0 };

  // Sort by rank
  const sorted = [...ranks].sort((a, b) => a - b);

  // Check if cards can form a consecutive sequence with jokers filling gaps
  let jokersNeeded = 0;
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i] - sorted[i - 1] - 1;
    if (gap < 0) return { valid: false, points: 0 };
    jokersNeeded += gap;
  }

  if (jokersNeeded > jokers.length) return { valid: false, points: 0 };

  // Remaining jokers extend the sequence at either end
  const remainingJokers = jokers.length - jokersNeeded;
  const totalLength = sorted.length + jokers.length;

  // Check high ace: Q-K-A (ranks 12,13,1) — only if ace is present and king is present
  // Handle ace-high: A can be rank 14 for Q-K-A sequences
  if (sorted.includes(1) && sorted.includes(13)) {
    const aceHighRanks = sorted.map(r => r === 1 ? 14 : r).sort((a, b) => a - b);
    let aceHighJokersNeeded = 0;
    let aceHighValid = true;
    for (let i = 1; i < aceHighRanks.length; i++) {
      const gap = aceHighRanks[i] - aceHighRanks[i - 1] - 1;
      if (gap < 0) { aceHighValid = false; break; }
      aceHighJokersNeeded += gap;
    }
    if (aceHighValid && aceHighJokersNeeded <= jokers.length) {
      const points = estimateJokerPoints(cards, 'sequence');
      return { valid: true, points };
    }
  }

  // No wrapping K-A-2
  if (sorted.includes(1) && sorted.includes(13) && !sorted.includes(12)) {
    // This might be an invalid wrap — already handled above for ace-high
  }

  const points = estimateJokerPoints(cards, 'sequence');
  return { valid: jokersNeeded <= jokers.length, points };
}

export function isValidSet(cards: Card[]): { valid: boolean; points: number } {
  if (cards.length < 3 || cards.length > 4) return { valid: false, points: 0 };

  const jokers = cards.filter(c => isJoker(c));
  const realCards = cards.filter(c => !isJoker(c));

  if (realCards.length < 2) return { valid: false, points: 0 };

  // All real cards must have the same rank
  const rank = realCards[0].rank;
  if (!realCards.every(c => c.rank === rank)) return { valid: false, points: 0 };

  // No duplicate suits among real cards
  const suits = realCards.map(c => c.suit);
  if (new Set(suits).size !== suits.length) return { valid: false, points: 0 };

  const points = cards.length * cardPoints(rank);
  return { valid: true, points };
}

export function isValidMeld(cards: Card[]): { valid: boolean; type: 'sequence' | 'set'; points: number } {
  const seq = isValidSequence(cards);
  if (seq.valid) return { valid: true, type: 'sequence', points: seq.points };

  const set = isValidSet(cards);
  if (set.valid) return { valid: true, type: 'set', points: set.points };

  return { valid: false, type: 'sequence', points: 0 };
}

export function isPureSequence(cards: Card[]): boolean {
  if (!isValidSequence(cards).valid) return false;
  return cards.every(c => !isJoker(c));
}

export function isValidFirstLaydown(melds: Card[][]): boolean {
  let totalPoints = 0;
  let hasPureSequence = false;

  for (const meldCards of melds) {
    const result = isValidMeld(meldCards);
    if (!result.valid) return false;
    totalPoints += result.points;
    if (result.type === 'sequence' && isPureSequence(meldCards)) {
      hasPureSequence = true;
    }
  }

  return totalPoints >= FIRST_LAYDOWN_MIN_POINTS && hasPureSequence;
}

export function canLayOff(card: Card, meld: Meld): boolean {
  if (meld.type === 'set') {
    if (meld.cards.length >= 4) return false;
    if (isJoker(card)) return true;
    const rank = meld.cards.find(c => !isJoker(c))?.rank;
    if (card.rank !== rank) return false;
    const suits = meld.cards.filter(c => !isJoker(c)).map(c => c.suit);
    return !suits.includes(card.suit);
  }

  // Sequence: try adding at either end
  const testStart = [card, ...meld.cards];
  const testEnd = [...meld.cards, card];
  return isValidSequence(testStart).valid || isValidSequence(testEnd).valid;
}

export function canSwapJoker(realCard: Card, meld: Meld): number {
  // Returns the index of the joker that can be swapped, or -1
  if (isJoker(realCard)) return -1;

  for (let i = 0; i < meld.cards.length; i++) {
    if (!isJoker(meld.cards[i])) continue;

    // Try replacing this joker with the real card
    const newCards = [...meld.cards];
    newCards[i] = realCard;

    if (meld.type === 'set') {
      if (isValidSet(newCards).valid) return i;
    } else {
      if (isValidSequence(newCards).valid) return i;
    }
  }

  return -1;
}

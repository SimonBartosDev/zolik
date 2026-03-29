import { Card, GameState } from './types';
import { cardPoints, GAME_OVER_SCORE } from './constants';

export function sumHandPoints(hand: Card[]): number {
  return hand.reduce((sum, card) => sum + cardPoints(card.rank), 0);
}

export function calculateRoundScores(state: GameState, winnerId: string): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const player of state.players) {
    scores[player.id] = player.id === winnerId ? 0 : sumHandPoints(player.hand);
  }
  return scores;
}

export function isGameOver(scores: Record<string, number>): { over: boolean; winner: string | null } {
  const hasReachedLimit = Object.values(scores).some(s => s >= GAME_OVER_SCORE);
  if (!hasReachedLimit) return { over: false, winner: null };

  // Winner is the player with the lowest score
  let winner = '';
  let lowestScore = Infinity;
  for (const [id, score] of Object.entries(scores)) {
    if (score < lowestScore) {
      lowestScore = score;
      winner = id;
    }
  }
  return { over: true, winner };
}

import { Card, GameState, GameAction, Meld, Player, PlayerView } from './types';
import { createDeck, shuffle } from './deck';
import { handSize } from './constants';
import { isValidMeld, isValidFirstLaydown, canLayOff, canSwapJoker, isJoker } from './validation';
import { calculateRoundScores, isGameOver } from './scoring';

let meldCounter = 0;

export function createGame(players: { id: string; name: string }[]): GameState {
  const deck = shuffle(createDeck());
  const cardsPerPlayer = handSize(players.length);

  const gamePlayers: Player[] = players.map(p => ({
    id: p.id,
    name: p.name,
    hand: [],
    hasLaidDown: false,
  }));

  // Deal cards
  for (let i = 0; i < cardsPerPlayer; i++) {
    for (const player of gamePlayers) {
      const card = deck.pop();
      if (card) player.hand.push(card);
    }
  }

  // Start discard pile with one card from the deck
  const firstDiscard = deck.pop()!;

  return {
    players: gamePlayers,
    drawPile: deck,
    discardPile: [firstDiscard],
    melds: [],
    currentPlayerIndex: 0,
    phase: 'draw',
    round: 1,
    scores: Object.fromEntries(players.map(p => [p.id, 0])),
    roundOver: false,
    roundWinner: null,
    roundScores: {},
  };
}

export function getPlayerView(state: GameState, playerId: string): PlayerView {
  const player = state.players.find(p => p.id === playerId);
  const currentPlayer = state.players[state.currentPlayerIndex];

  const gameOverResult = isGameOver(state.scores);

  return {
    hand: player?.hand ?? [],
    melds: state.melds,
    discardTop: state.discardPile.length > 0 ? state.discardPile[state.discardPile.length - 1] : null,
    drawCount: state.drawPile.length,
    currentPlayerId: currentPlayer?.id ?? '',
    phase: state.phase,
    players: state.players.map(p => ({
      id: p.id,
      name: p.name,
      cardCount: p.hand.length,
      hasLaidDown: p.hasLaidDown,
    })),
    scores: state.scores,
    round: state.round,
    roundOver: state.roundOver,
    roundWinner: state.roundWinner,
    roundScores: state.roundScores,
    gameOver: gameOverResult.over,
    gameWinner: gameOverResult.winner,
  };
}

function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

function reshuffleDiscard(state: GameState): void {
  if (state.drawPile.length > 0) return;
  if (state.discardPile.length <= 1) return;

  const topCard = state.discardPile.pop()!;
  state.drawPile = shuffle(state.discardPile);
  state.discardPile = [topCard];
}

function advanceTurn(state: GameState): void {
  state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  state.phase = 'draw';
}

function endRound(state: GameState, winnerId: string): void {
  const roundScores = calculateRoundScores(state, winnerId);
  state.roundScores = roundScores;

  // Add round scores to cumulative scores
  for (const [id, pts] of Object.entries(roundScores)) {
    state.scores[id] = (state.scores[id] || 0) + pts;
  }

  state.roundOver = true;
  state.roundWinner = winnerId;
}

export function startNextRound(state: GameState): GameState {
  const newState = createGame(
    state.players.map(p => ({ id: p.id, name: p.name }))
  );
  newState.scores = { ...state.scores };
  newState.round = state.round + 1;
  return newState;
}

export function executeAction(state: GameState, action: GameAction): { success: boolean; error?: string } {
  const currentPlayer = getCurrentPlayer(state);

  if (state.roundOver) {
    return { success: false, error: 'Round is over' };
  }

  if (action.playerId !== currentPlayer.id) {
    return { success: false, error: 'Not your turn' };
  }

  switch (action.type) {
    case 'draw-pile': {
      if (state.phase !== 'draw') return { success: false, error: 'Cannot draw now' };

      reshuffleDiscard(state);
      if (state.drawPile.length === 0) return { success: false, error: 'No cards to draw' };

      const card = state.drawPile.pop()!;
      currentPlayer.hand.push(card);
      state.phase = 'play';
      return { success: true };
    }

    case 'draw-discard': {
      if (state.phase !== 'draw') return { success: false, error: 'Cannot draw now' };
      if (state.discardPile.length === 0) return { success: false, error: 'Discard pile empty' };

      const card = state.discardPile.pop()!;
      currentPlayer.hand.push(card);
      state.phase = 'play';
      return { success: true };
    }

    case 'first-laydown': {
      if (state.phase !== 'play') return { success: false, error: 'Cannot meld now' };
      if (currentPlayer.hasLaidDown) return { success: false, error: 'Already laid down' };
      if (!action.meldGroups || action.meldGroups.length === 0) {
        return { success: false, error: 'Provide meld groups for first laydown' };
      }

      // Resolve all meld groups to cards
      const allMeldCards: Card[][] = [];
      const allCardIds = new Set<string>();
      for (const group of action.meldGroups) {
        const cards: Card[] = [];
        for (const id of group) {
          if (allCardIds.has(id)) return { success: false, error: 'Duplicate card' };
          const card = currentPlayer.hand.find(c => c.id === id);
          if (!card) return { success: false, error: `Card ${id} not in hand` };
          cards.push(card);
          allCardIds.add(id);
        }
        allMeldCards.push(cards);
      }

      // Validate first laydown
      if (!isValidFirstLaydown(allMeldCards)) {
        return { success: false, error: 'First laydown needs ≥51 points and a pure sequence' };
      }

      // All valid — remove cards and add melds
      for (const cards of allMeldCards) {
        const result = isValidMeld(cards);
        for (const card of cards) {
          const idx = currentPlayer.hand.findIndex(c => c.id === card.id);
          if (idx !== -1) currentPlayer.hand.splice(idx, 1);
        }
        state.melds.push({
          id: `meld_${++meldCounter}`,
          cards,
          type: result.type,
          ownerIds: [currentPlayer.id],
        });
      }

      currentPlayer.hasLaidDown = true;

      if (currentPlayer.hand.length === 0) {
        endRound(state, currentPlayer.id);
      }

      return { success: true };
    }

    case 'meld': {
      if (state.phase !== 'play') return { success: false, error: 'Cannot meld now' };
      if (!currentPlayer.hasLaidDown) return { success: false, error: 'Must do first laydown first (use "Lay Down" button)' };
      if (!action.cardIds || action.cardIds.length < 3) {
        return { success: false, error: 'Need at least 3 cards for a meld' };
      }

      const meldCards: Card[] = [];
      for (const id of action.cardIds) {
        const card = currentPlayer.hand.find(c => c.id === id);
        if (!card) return { success: false, error: `Card ${id} not in hand` };
        meldCards.push(card);
      }

      const result = isValidMeld(meldCards);
      if (!result.valid) return { success: false, error: 'Invalid meld' };

      for (const card of meldCards) {
        const idx = currentPlayer.hand.findIndex(c => c.id === card.id);
        if (idx !== -1) currentPlayer.hand.splice(idx, 1);
      }

      state.melds.push({
        id: `meld_${++meldCounter}`,
        cards: meldCards,
        type: result.type,
        ownerIds: [currentPlayer.id],
      });

      if (currentPlayer.hand.length === 0) {
        endRound(state, currentPlayer.id);
      }

      return { success: true };
    }

    case 'lay-off': {
      if (state.phase !== 'play') return { success: false, error: 'Cannot lay off now' };
      if (!currentPlayer.hasLaidDown) return { success: false, error: 'Must complete first laydown before laying off' };
      if (!action.cardIds || action.cardIds.length !== 1) return { success: false, error: 'Lay off one card at a time' };
      if (!action.meldId) return { success: false, error: 'Specify which meld' };

      const card = currentPlayer.hand.find(c => c.id === action.cardIds![0]);
      if (!card) return { success: false, error: 'Card not in hand' };

      const meld = state.melds.find(m => m.id === action.meldId);
      if (!meld) return { success: false, error: 'Meld not found' };

      if (!canLayOff(card, meld)) return { success: false, error: 'Cannot add this card to this meld' };

      // Add card to meld in correct position
      if (meld.type === 'set') {
        meld.cards.push(card);
      } else {
        // For sequences, add at correct position
        const realCards = meld.cards.filter(c => !isJoker(c));
        const minRank = Math.min(...realCards.map(c => c.rank));
        if (!isJoker(card) && (card.rank < minRank || card.rank === 1)) {
          meld.cards.unshift(card); // Add to beginning
        } else {
          meld.cards.push(card); // Add to end
        }
      }

      if (!meld.ownerIds.includes(currentPlayer.id)) {
        meld.ownerIds.push(currentPlayer.id);
      }

      // Remove from hand
      const idx = currentPlayer.hand.findIndex(c => c.id === card.id);
      if (idx !== -1) currentPlayer.hand.splice(idx, 1);

      if (currentPlayer.hand.length === 0) {
        endRound(state, currentPlayer.id);
      }

      return { success: true };
    }

    case 'swap-joker': {
      if (state.phase !== 'play') return { success: false, error: 'Cannot swap now' };
      if (!currentPlayer.hasLaidDown) return { success: false, error: 'Must complete first laydown first' };
      if (!action.cardIds || action.cardIds.length !== 1) return { success: false, error: 'Provide one card to swap' };
      if (!action.meldId) return { success: false, error: 'Specify which meld' };

      const card = currentPlayer.hand.find(c => c.id === action.cardIds![0]);
      if (!card) return { success: false, error: 'Card not in hand' };

      const meld = state.melds.find(m => m.id === action.meldId);
      if (!meld) return { success: false, error: 'Meld not found' };

      const jokerIdx = canSwapJoker(card, meld);
      if (jokerIdx === -1) return { success: false, error: 'Cannot swap joker with this card' };

      // Swap
      const joker = meld.cards[jokerIdx];
      meld.cards[jokerIdx] = card;

      // Remove card from hand, add joker to hand
      const handIdx = currentPlayer.hand.findIndex(c => c.id === card.id);
      if (handIdx !== -1) currentPlayer.hand.splice(handIdx, 1);
      currentPlayer.hand.push(joker);

      return { success: true };
    }

    case 'discard': {
      if (state.phase !== 'play' && state.phase !== 'discard') {
        return { success: false, error: 'Cannot discard now' };
      }
      if (!action.cardIds || action.cardIds.length !== 1) return { success: false, error: 'Discard exactly one card' };

      const card = currentPlayer.hand.find(c => c.id === action.cardIds![0]);
      if (!card) return { success: false, error: 'Card not in hand' };

      // Remove from hand
      const idx = currentPlayer.hand.findIndex(c => c.id === card.id);
      if (idx !== -1) currentPlayer.hand.splice(idx, 1);

      state.discardPile.push(card);

      if (currentPlayer.hand.length === 0) {
        endRound(state, currentPlayer.id);
      } else {
        advanceTurn(state);
      }

      return { success: true };
    }

    case 'done': {
      if (state.phase !== 'play') return { success: false, error: 'Nothing to finish' };
      state.phase = 'discard';
      return { success: true };
    }

    default:
      return { success: false, error: 'Unknown action' };
  }
}

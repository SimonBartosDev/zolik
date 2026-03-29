'use client';

import { useState, useCallback } from 'react';
import { PlayerView } from '@/lib/game/types';
import PlayerHand from './PlayerHand';
import MeldZone from './MeldZone';
import DrawPile from './DrawPile';
import OpponentBar from './OpponentBar';
import Scoreboard from './Scoreboard';
import ActionBar from './ActionBar';

interface GameScreenProps {
  view: PlayerView;
  playerId: string;
  hostId: string;
  onAction: (type: string, data?: Record<string, unknown>) => Promise<void>;
  onNextRound: () => void;
}

export default function GameScreen({ view, playerId, hostId, onAction, onNextRound }: GameScreenProps) {
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set());
  const [selectedMeldId, setSelectedMeldId] = useState<string | null>(null);
  const [firstLaydownMelds, setFirstLaydownMelds] = useState<string[][]>([]);

  const isMyTurn = view.currentPlayerId === playerId;
  const myPlayer = view.players.find(p => p.id === playerId);
  const opponents = view.players.filter(p => p.id !== playerId);

  const toggleCard = useCallback((id: string) => {
    setSelectedCardIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = () => {
    setSelectedCardIds(new Set());
    setSelectedMeldId(null);
  };

  // First laydown: stage melds
  const handleAddToFirstLaydown = () => {
    const ids = Array.from(selectedCardIds);
    setFirstLaydownMelds(prev => [...prev, ids]);
    setSelectedCardIds(new Set());
  };

  const handleFirstLaydown = async () => {
    await onAction('first-laydown', { meldGroups: firstLaydownMelds });
    setFirstLaydownMelds([]);
    clearSelection();
  };

  const handleClearFirstLaydown = () => {
    setFirstLaydownMelds([]);
    clearSelection();
  };

  const handleMeld = async () => {
    await onAction('meld', { cardIds: Array.from(selectedCardIds) });
    clearSelection();
  };

  const handleLayOff = async () => {
    const cardId = Array.from(selectedCardIds)[0];
    await onAction('lay-off', { cardIds: [cardId], meldId: selectedMeldId });
    clearSelection();
  };

  const handleSwapJoker = async () => {
    const cardId = Array.from(selectedCardIds)[0];
    await onAction('swap-joker', { cardIds: [cardId], meldId: selectedMeldId });
    clearSelection();
  };

  const handleDiscard = async () => {
    const cardId = Array.from(selectedCardIds)[0];
    await onAction('discard', { cardIds: [cardId] });
    clearSelection();
    setFirstLaydownMelds([]);
  };

  const handleDone = async () => {
    await onAction('done');
  };

  // Compute which cards are staged in first laydown
  const stagedCardIds = new Set(firstLaydownMelds.flat());

  // Filter out staged cards from hand display
  const visibleHand = view.hand.filter(c => !stagedCardIds.has(c.id));

  // Round over overlay
  if (view.roundOver || view.gameOver) {
    const winnerName = view.players.find(p => p.id === (view.gameOver ? view.gameWinner : view.roundWinner))?.name;

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-sm text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            {view.gameOver ? 'Game Over!' : 'Round Over!'}
          </h2>
          <p className="text-slate-400 mb-6">
            {winnerName} {view.gameOver ? 'wins the game!' : 'wins the round!'}
          </p>

          <Scoreboard
            scores={view.scores}
            players={view.players}
            round={view.round}
            roundScores={view.roundScores}
          />

          {!view.gameOver && playerId === hostId && (
            <button
              onClick={onNextRound}
              className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors"
            >
              Next Round
            </button>
          )}

          {!view.gameOver && playerId !== hostId && (
            <p className="mt-6 text-slate-400 text-sm">Waiting for host to start next round...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top: opponents */}
      <div className="p-2 border-b border-white/5">
        <OpponentBar opponents={opponents} currentPlayerId={view.currentPlayerId} />
      </div>

      {/* Scoreboard */}
      <div className="px-3 pt-2">
        <Scoreboard scores={view.scores} players={view.players} round={view.round} />
      </div>

      {/* Melds zone */}
      <div className="flex-1 px-2 py-2 overflow-y-auto">
        <div className="text-[10px] text-slate-500 uppercase tracking-wider text-center mb-1">Table Melds</div>
        <MeldZone
          melds={view.melds}
          onMeldClick={isMyTurn && myPlayer?.hasLaidDown ? (id) => setSelectedMeldId(prev => prev === id ? null : id) : undefined}
          selectedMeldId={selectedMeldId}
        />
      </div>

      {/* Draw/discard piles */}
      <DrawPile
        drawCount={view.drawCount}
        discardTop={view.discardTop}
        onDrawPile={() => onAction('draw-pile')}
        onDrawDiscard={() => onAction('draw-discard')}
        canDraw={isMyTurn && view.phase === 'draw'}
      />

      {/* Phase indicator */}
      <div className="flex justify-center gap-4 py-1">
        {(['draw', 'play', 'discard'] as const).map((p) => (
          <span
            key={p}
            className={`text-xs uppercase tracking-wider ${
              view.phase === p && isMyTurn ? 'text-amber-400 font-medium' : 'text-slate-600'
            }`}
          >
            {p}
          </span>
        ))}
      </div>

      {/* Staged first laydown melds preview */}
      {firstLaydownMelds.length > 0 && (
        <div className="px-3 py-1">
          <div className="flex flex-wrap gap-2 justify-center">
            {firstLaydownMelds.map((group, i) => (
              <div key={i} className="flex gap-0.5 bg-amber-500/10 border border-amber-500/30 rounded px-2 py-1">
                <span className="text-amber-300 text-xs">Meld {i + 1}: {group.length} cards</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <ActionBar
        phase={view.phase}
        isMyTurn={isMyTurn}
        selectedCount={selectedCardIds.size}
        hasLaidDown={myPlayer?.hasLaidDown ?? false}
        selectedMeldId={selectedMeldId}
        firstLaydownMelds={firstLaydownMelds}
        onMeld={handleMeld}
        onAddToFirstLaydown={handleAddToFirstLaydown}
        onFirstLaydown={handleFirstLaydown}
        onClearFirstLaydown={handleClearFirstLaydown}
        onLayOff={handleLayOff}
        onSwapJoker={handleSwapJoker}
        onDiscard={handleDiscard}
        onDone={handleDone}
      />

      {/* Player's hand */}
      <div className="border-t border-white/5 bg-slate-900/50">
        <PlayerHand
          cards={visibleHand}
          selectedIds={selectedCardIds}
          onToggleSelect={toggleCard}
          disabled={!isMyTurn || view.phase === 'draw'}
        />
      </div>
    </div>
  );
}

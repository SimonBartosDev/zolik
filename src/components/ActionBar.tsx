'use client';

import { Phase } from '@/lib/game/types';

interface ActionBarProps {
  phase: Phase;
  isMyTurn: boolean;
  selectedCount: number;
  hasLaidDown: boolean;
  selectedMeldId: string | null;
  firstLaydownMelds: string[][];
  onMeld: () => void;
  onAddToFirstLaydown: () => void;
  onFirstLaydown: () => void;
  onClearFirstLaydown: () => void;
  onLayOff: () => void;
  onSwapJoker: () => void;
  onDiscard: () => void;
  onDone: () => void;
}

export default function ActionBar({
  phase,
  isMyTurn,
  selectedCount,
  hasLaidDown,
  selectedMeldId,
  firstLaydownMelds,
  onMeld,
  onAddToFirstLaydown,
  onFirstLaydown,
  onClearFirstLaydown,
  onLayOff,
  onSwapJoker,
  onDiscard,
  onDone,
}: ActionBarProps) {
  if (!isMyTurn) {
    return (
      <div className="flex justify-center py-3">
        <span className="text-slate-400 text-sm">Waiting for other player...</span>
      </div>
    );
  }

  if (phase === 'draw') {
    return (
      <div className="flex justify-center py-3">
        <span className="text-amber-300 text-sm font-medium">Draw a card from the pile or discard</span>
      </div>
    );
  }

  const btnBase = "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed";

  return (
    <div className="flex flex-col gap-2 items-center py-3 px-2">
      {/* First laydown staging area */}
      {!hasLaidDown && phase === 'play' && (
        <div className="w-full max-w-md">
          {firstLaydownMelds.length > 0 && (
            <div className="text-xs text-slate-400 mb-1 text-center">
              First laydown: {firstLaydownMelds.length} meld{firstLaydownMelds.length > 1 ? 's' : ''} staged
              ({firstLaydownMelds.reduce((s, m) => s + m.length, 0)} cards)
            </div>
          )}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={onAddToFirstLaydown}
              disabled={selectedCount < 3}
              className={`${btnBase} bg-amber-600 hover:bg-amber-500 text-white`}
            >
              + Add Meld ({selectedCount})
            </button>
            {firstLaydownMelds.length > 0 && (
              <>
                <button
                  onClick={onFirstLaydown}
                  className={`${btnBase} bg-emerald-600 hover:bg-emerald-500 text-white`}
                >
                  Lay Down All
                </button>
                <button
                  onClick={onClearFirstLaydown}
                  className={`${btnBase} bg-slate-600 hover:bg-slate-500 text-white`}
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Regular actions */}
      <div className="flex flex-wrap gap-2 justify-center">
        {phase === 'play' && (
          <>
            {hasLaidDown && (
              <>
                <button
                  onClick={onMeld}
                  disabled={selectedCount < 3}
                  className={`${btnBase} bg-emerald-600 hover:bg-emerald-500 text-white`}
                >
                  Meld ({selectedCount})
                </button>
                <button
                  onClick={onLayOff}
                  disabled={selectedCount !== 1 || !selectedMeldId}
                  className={`${btnBase} bg-blue-600 hover:bg-blue-500 text-white`}
                >
                  Lay Off
                </button>
                <button
                  onClick={onSwapJoker}
                  disabled={selectedCount !== 1 || !selectedMeldId}
                  className={`${btnBase} bg-violet-600 hover:bg-violet-500 text-white`}
                >
                  Swap Joker
                </button>
              </>
            )}

            <button
              onClick={onDiscard}
              disabled={selectedCount !== 1}
              className={`${btnBase} bg-red-600 hover:bg-red-500 text-white`}
            >
              Discard
            </button>
          </>
        )}

        {phase === 'discard' && (
          <button
            onClick={onDiscard}
            disabled={selectedCount !== 1}
            className={`${btnBase} bg-red-600 hover:bg-red-500 text-white`}
          >
            Discard Selected Card
          </button>
        )}
      </div>
    </div>
  );
}

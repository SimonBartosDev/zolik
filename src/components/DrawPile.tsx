'use client';

import { Card as CardType } from '@/lib/game/types';
import Card from './Card';

interface DrawPileProps {
  drawCount: number;
  discardTop: CardType | null;
  onDrawPile: () => void;
  onDrawDiscard: () => void;
  canDraw: boolean;
}

export default function DrawPile({ drawCount, discardTop, onDrawPile, onDrawDiscard, canDraw }: DrawPileProps) {
  return (
    <div className="flex items-center gap-6 justify-center py-3">
      {/* Draw pile */}
      <div className="flex flex-col items-center gap-1">
        <div
          onClick={canDraw ? onDrawPile : undefined}
          className={`
            w-16 h-24 rounded-lg
            bg-gradient-to-br from-slate-700 to-slate-800
            border border-slate-600
            shadow-lg
            flex items-center justify-center
            select-none
            ${canDraw ? 'cursor-pointer hover:scale-105 hover:shadow-xl active:scale-95' : 'opacity-50'}
            transition-all duration-150
          `}
        >
          <span className="text-slate-400 text-xs font-medium">{drawCount}</span>
        </div>
        <span className="text-[10px] text-slate-400 uppercase tracking-wider">Draw</span>
      </div>

      {/* Discard pile */}
      <div className="flex flex-col items-center gap-1">
        {discardTop ? (
          <div onClick={canDraw ? onDrawDiscard : undefined}>
            <Card
              card={discardTop}
              onClick={canDraw ? onDrawDiscard : undefined}
              disabled={!canDraw}
            />
          </div>
        ) : (
          <div className="w-16 h-24 rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center">
            <span className="text-slate-500 text-xs">Empty</span>
          </div>
        )}
        <span className="text-[10px] text-slate-400 uppercase tracking-wider">Discard</span>
      </div>
    </div>
  );
}

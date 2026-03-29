'use client';

import { Meld } from '@/lib/game/types';
import Card from './Card';

interface MeldZoneProps {
  melds: Meld[];
  onMeldClick?: (meldId: string) => void;
  selectedMeldId?: string | null;
}

export default function MeldZone({ melds, onMeldClick, selectedMeldId }: MeldZoneProps) {
  if (melds.length === 0) {
    return (
      <div className="text-slate-500 text-sm text-center py-4">
        No melds on the table yet
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3 justify-center p-2">
      {melds.map((meld) => (
        <div
          key={meld.id}
          onClick={() => onMeldClick?.(meld.id)}
          className={`
            flex gap-0.5 p-1.5 rounded-lg
            ${selectedMeldId === meld.id ? 'bg-blue-500/20 ring-2 ring-blue-400' : 'bg-white/5'}
            ${onMeldClick ? 'cursor-pointer hover:bg-white/10' : ''}
            transition-colors
          `}
        >
          {meld.cards.map((card) => (
            <Card key={card.id} card={card} small />
          ))}
        </div>
      ))}
    </div>
  );
}

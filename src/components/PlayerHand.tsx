'use client';

import { Card as CardType } from '@/lib/game/types';
import Card from './Card';

interface PlayerHandProps {
  cards: CardType[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  disabled?: boolean;
}

export default function PlayerHand({ cards, selectedIds, onToggleSelect, disabled }: PlayerHandProps) {
  // Sort hand: by suit, then rank
  const suitOrder = { hearts: 0, diamonds: 1, clubs: 2, spades: 3, joker: 4 };
  const sorted = [...cards].sort((a, b) => {
    const suitDiff = suitOrder[a.suit] - suitOrder[b.suit];
    if (suitDiff !== 0) return suitDiff;
    return a.rank - b.rank;
  });

  return (
    <div className="flex flex-wrap gap-1 justify-center items-end p-2 min-h-[120px]">
      {sorted.map((card) => (
        <Card
          key={card.id}
          card={card}
          selected={selectedIds.has(card.id)}
          onClick={() => onToggleSelect(card.id)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

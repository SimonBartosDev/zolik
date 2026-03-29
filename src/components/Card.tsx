'use client';

import { Card as CardType } from '@/lib/game/types';
import { RANK_NAMES, SUIT_SYMBOLS } from '@/lib/game/constants';

interface CardProps {
  card: CardType;
  selected?: boolean;
  onClick?: () => void;
  faceDown?: boolean;
  small?: boolean;
  disabled?: boolean;
}

export default function Card({ card, selected, onClick, faceDown, small, disabled }: CardProps) {
  if (faceDown) {
    return (
      <div
        className={`
          ${small ? 'w-10 h-14 rounded' : 'w-16 h-24 rounded-lg'}
          bg-gradient-to-br from-slate-700 to-slate-800
          border border-slate-600
          shadow-md
          flex items-center justify-center
          select-none
        `}
      >
        <div className={`${small ? 'text-xs' : 'text-lg'} text-slate-500`}>♠</div>
      </div>
    );
  }

  const isJoker = card.suit === 'joker';
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const colorClass = isJoker ? 'text-violet-500' : isRed ? 'text-red-500' : 'text-slate-800';
  const symbol = SUIT_SYMBOLS[card.suit];
  const rankName = RANK_NAMES[card.rank];

  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`
        ${small ? 'w-10 h-14 rounded' : 'w-16 h-24 rounded-lg'}
        bg-white
        border ${selected ? 'border-blue-400 ring-2 ring-blue-400' : 'border-slate-200'}
        shadow-md hover:shadow-lg
        flex flex-col justify-between
        ${small ? 'p-0.5' : 'p-1.5'}
        select-none
        transition-all duration-150
        ${selected ? (small ? '-translate-y-1' : '-translate-y-3') : ''}
        ${onClick && !disabled ? 'cursor-pointer hover:scale-105 active:scale-95' : ''}
        ${disabled ? 'opacity-50' : ''}
        relative
      `}
    >
      {isJoker ? (
        <div className="flex-1 flex items-center justify-center">
          <span className={`${small ? 'text-lg' : 'text-2xl'} text-violet-500`}>★</span>
        </div>
      ) : (
        <>
          <div className={`${colorClass} ${small ? 'text-[9px] leading-tight' : 'text-xs'} font-semibold`}>
            {rankName}
            <span className={small ? 'text-[8px]' : 'text-[10px]'}>{symbol}</span>
          </div>
          <div className={`${colorClass} ${small ? 'text-sm' : 'text-xl'} text-center`}>
            {symbol}
          </div>
          <div className={`${colorClass} ${small ? 'text-[9px] leading-tight' : 'text-xs'} font-semibold self-end rotate-180`}>
            {rankName}
            <span className={small ? 'text-[8px]' : 'text-[10px]'}>{symbol}</span>
          </div>
        </>
      )}
    </div>
  );
}

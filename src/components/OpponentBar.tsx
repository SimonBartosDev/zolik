'use client';

interface OpponentInfo {
  id: string;
  name: string;
  cardCount: number;
  hasLaidDown: boolean;
}

interface OpponentBarProps {
  opponents: OpponentInfo[];
  currentPlayerId: string;
}

export default function OpponentBar({ opponents, currentPlayerId }: OpponentBarProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center p-2">
      {opponents.map((opp) => (
        <div
          key={opp.id}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg
            ${opp.id === currentPlayerId
              ? 'bg-amber-500/20 border border-amber-500/40'
              : 'bg-white/5 border border-white/10'
            }
            transition-colors
          `}
        >
          <div className="flex flex-col">
            <span className={`text-sm font-medium ${opp.id === currentPlayerId ? 'text-amber-300' : 'text-slate-300'}`}>
              {opp.name}
            </span>
            <span className="text-[10px] text-slate-500">
              {opp.cardCount} cards {opp.hasLaidDown && '· laid down'}
            </span>
          </div>
          {opp.id === currentPlayerId && (
            <span className="text-amber-400 text-xs">●</span>
          )}
        </div>
      ))}
    </div>
  );
}

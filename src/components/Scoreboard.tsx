'use client';

interface ScoreboardProps {
  scores: Record<string, number>;
  players: { id: string; name: string }[];
  round: number;
  roundScores?: Record<string, number>;
}

export default function Scoreboard({ scores, players, round, roundScores }: ScoreboardProps) {
  const sorted = [...players].sort((a, b) => (scores[a.id] || 0) - (scores[b.id] || 0));

  return (
    <div className="bg-white/5 rounded-lg p-3 border border-white/10">
      <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">
        Round {round} · Scores
      </div>
      <div className="space-y-1">
        {sorted.map((p, i) => (
          <div key={p.id} className="flex items-center justify-between text-sm">
            <span className="text-slate-300">
              <span className="text-slate-500 mr-1">{i + 1}.</span>
              {p.name}
            </span>
            <div className="flex items-center gap-2">
              {roundScores && roundScores[p.id] !== undefined && (
                <span className={`text-xs ${roundScores[p.id] === 0 ? 'text-green-400' : 'text-red-400'}`}>
                  +{roundScores[p.id]}
                </span>
              )}
              <span className="text-slate-200 font-medium tabular-nums">
                {scores[p.id] || 0}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

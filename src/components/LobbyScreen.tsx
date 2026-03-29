'use client';

import { useState } from 'react';

interface LobbyScreenProps {
  code: string;
  players: { id: string; name: string }[];
  hostId: string;
  playerId: string;
  onStart: () => void;
  onLeave: () => void;
  loading?: boolean;
}

export default function LobbyScreen({ code, players, hostId, playerId, onStart, onLeave, loading }: LobbyScreenProps) {
  const isHost = playerId === hostId;
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-white mb-1">Game Lobby</h2>
          <p className="text-slate-400 text-sm">Share the code with your friends</p>
        </div>

        {/* Room code */}
        <button
          onClick={copyCode}
          className="w-full py-4 bg-slate-800/50 border border-slate-700 rounded-lg mb-6 hover:bg-slate-800 transition-colors group"
        >
          <div className="text-3xl font-mono font-bold text-white tracking-[0.4em]">{code}</div>
          <div className="text-xs text-slate-500 mt-1 group-hover:text-slate-400">
            {copied ? 'Copied!' : 'Click to copy'}
          </div>
        </button>

        {/* Players */}
        <div className="bg-slate-800/30 rounded-lg border border-slate-700/50 p-4 mb-6">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">
            Players ({players.length}/6)
          </div>
          <div className="space-y-2">
            {players.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-1">
                <span className="text-slate-200 text-sm">
                  {p.name}
                  {p.id === playerId && <span className="text-slate-500 ml-1">(you)</span>}
                </span>
                {p.id === hostId && (
                  <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">Host</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {isHost ? (
            <button
              onClick={onStart}
              disabled={loading || players.length < 2}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
            >
              {players.length < 2 ? 'Waiting for players...' : 'Start Game'}
            </button>
          ) : (
            <div className="text-center py-3 text-slate-400 text-sm">
              Waiting for host to start...
            </div>
          )}

          <button
            onClick={onLeave}
            className="w-full py-2 text-slate-400 hover:text-white text-sm transition-colors"
          >
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}

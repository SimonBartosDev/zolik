'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { PlayerView } from '@/lib/game/types';
import HomeScreen from '@/components/HomeScreen';
import LobbyScreen from '@/components/LobbyScreen';
import GameScreen from '@/components/GameScreen';

type Screen = 'home' | 'lobby' | 'game';

export default function Home() {
  const [screen, setScreen] = useState<Screen>('home');
  const [roomCode, setRoomCode] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [hostId, setHostId] = useState('');
  const [players, setPlayers] = useState<{ id: string; name: string }[]>([]);
  const [gameView, setGameView] = useState<PlayerView | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const startPolling = useCallback((code: string, pid: string) => {
    if (pollRef.current) clearInterval(pollRef.current);

    const poll = async () => {
      try {
        const res = await fetch(`/api/rooms/${code}/state?playerId=${pid}`);
        if (!res.ok) return;
        const data = await res.json();

        if (data.game) {
          setGameView(data.game);
          setHostId(data.hostId);
          setScreen('game');
        } else if (data.players) {
          setPlayers(data.players);
          setHostId(data.hostId);
        }
      } catch {
        // Silently retry on next poll
      }
    };

    poll();
    pollRef.current = setInterval(poll, 800);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const handleCreateRoom = async (name: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRoomCode(data.code);
      setPlayerId(data.playerId);
      setHostId(data.playerId);
      setPlayers([{ id: data.playerId, name }]);
      setScreen('lobby');
      startPolling(data.code, data.playerId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (name: string, code: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/rooms/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRoomCode(code);
      setPlayerId(data.playerId);
      setScreen('lobby');
      startPolling(code, data.playerId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/rooms/${roomCode}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game');
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = () => {
    stopPolling();
    setScreen('home');
    setRoomCode('');
    setPlayerId('');
    setGameView(null);
    setPlayers([]);
    setError('');
  };

  const handleAction = async (type: string, data?: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, playerId, ...data }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || 'Action failed');
        setTimeout(() => setError(''), 3000);
      }
    } catch {
      setError('Network error');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleNextRound = async () => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}/action`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to start next round');
      }
    } catch {
      setError('Network error');
    }
  };

  return (
    <>
      {error && screen === 'game' && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          {error}
        </div>
      )}

      {screen === 'home' && (
        <HomeScreen
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          loading={loading}
          error={error}
        />
      )}

      {screen === 'lobby' && (
        <LobbyScreen
          code={roomCode}
          players={players}
          hostId={hostId}
          playerId={playerId}
          onStart={handleStart}
          onLeave={handleLeave}
          loading={loading}
        />
      )}

      {screen === 'game' && gameView && (
        <GameScreen
          view={gameView}
          playerId={playerId}
          hostId={hostId}
          onAction={handleAction}
          onNextRound={handleNextRound}
        />
      )}
    </>
  );
}

import { NextResponse } from 'next/server';
import { customAlphabet } from 'nanoid';
import { setRoom } from '@/lib/store';

const generateCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);

export async function POST(request: Request) {
  const { playerName } = await request.json();
  if (!playerName || typeof playerName !== 'string') {
    return NextResponse.json({ error: 'Name required' }, { status: 400 });
  }

  const code = generateCode();
  const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const room = {
    code,
    hostId: playerId,
    status: 'lobby' as const,
    players: [{ id: playerId, name: playerName.trim().slice(0, 20) }],
    game: null,
    lastActivity: Date.now(),
  };

  await setRoom(code, room);

  return NextResponse.json({ code, playerId });
}

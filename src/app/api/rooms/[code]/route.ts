import { NextResponse } from 'next/server';
import { getRoom, setRoom } from '@/lib/store';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  return NextResponse.json({
    code: room.code,
    status: room.status,
    hostId: room.hostId,
    players: room.players,
    hasGame: !!room.game,
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  if (room.status !== 'lobby') {
    return NextResponse.json({ error: 'Game already in progress' }, { status: 400 });
  }

  if (room.players.length >= 6) {
    return NextResponse.json({ error: 'Room is full (max 6 players)' }, { status: 400 });
  }

  const { playerName } = await request.json();
  if (!playerName || typeof playerName !== 'string') {
    return NextResponse.json({ error: 'Name required' }, { status: 400 });
  }

  const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  room.players.push({ id: playerId, name: playerName.trim().slice(0, 20) });
  room.lastActivity = Date.now();

  await setRoom(code, room);

  return NextResponse.json({ playerId });
}

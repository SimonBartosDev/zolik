import { NextResponse } from 'next/server';
import { getRoom, setRoom } from '@/lib/store';
import { createGame } from '@/lib/game/engine';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  const { playerId } = await request.json();
  if (playerId !== room.hostId) {
    return NextResponse.json({ error: 'Only host can start the game' }, { status: 403 });
  }

  if (room.players.length < 2) {
    return NextResponse.json({ error: 'Need at least 2 players' }, { status: 400 });
  }

  if (room.status === 'playing') {
    return NextResponse.json({ error: 'Game already started' }, { status: 400 });
  }

  room.game = createGame(room.players);
  room.status = 'playing';
  room.lastActivity = Date.now();

  await setRoom(code, room);

  return NextResponse.json({ success: true });
}

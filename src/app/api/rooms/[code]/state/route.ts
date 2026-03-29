import { NextResponse } from 'next/server';
import { getRoom } from '@/lib/store';
import { getPlayerView } from '@/lib/game/engine';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  const url = new URL(request.url);
  const playerId = url.searchParams.get('playerId');
  if (!playerId) {
    return NextResponse.json({ error: 'playerId required' }, { status: 400 });
  }

  if (!room.game) {
    return NextResponse.json({
      status: room.status,
      players: room.players,
      hostId: room.hostId,
      game: null,
    });
  }

  const view = getPlayerView(room.game, playerId);
  return NextResponse.json({
    status: room.status,
    hostId: room.hostId,
    game: view,
  });
}

import { NextResponse } from 'next/server';
import { getRoom, setRoom } from '@/lib/store';
import { executeAction, startNextRound } from '@/lib/game/engine';
import { GameAction } from '@/lib/game/types';
import { isGameOver } from '@/lib/game/scoring';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  if (!room.game) {
    return NextResponse.json({ error: 'Game not started' }, { status: 400 });
  }

  const body = await request.json();
  const action: GameAction = {
    type: body.type,
    playerId: body.playerId,
    cardIds: body.cardIds,
    meldGroups: body.meldGroups,
    meldId: body.meldId,
    jokerIndex: body.jokerIndex,
  };

  const result = executeAction(room.game, action);
  room.lastActivity = Date.now();

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  if (room.game.roundOver) {
    const gameOverResult = isGameOver(room.game.scores);
    if (gameOverResult.over) {
      room.status = 'game-over';
    } else {
      room.status = 'round-over';
    }
  }

  await setRoom(code, room);

  return NextResponse.json({ success: true });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  if (!room.game || !room.game.roundOver) {
    return NextResponse.json({ error: 'Round not over' }, { status: 400 });
  }

  const { playerId } = await request.json();
  if (playerId !== room.hostId) {
    return NextResponse.json({ error: 'Only host can start next round' }, { status: 403 });
  }

  room.game = startNextRound(room.game);
  room.status = 'playing';
  room.lastActivity = Date.now();

  await setRoom(code, room);

  return NextResponse.json({ success: true });
}

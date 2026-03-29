import { Redis } from '@upstash/redis';
import { Room } from './game/types';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const ROOM_TTL = 2 * 60 * 60; // 2 hours

function roomKey(code: string): string {
  return `room:${code}`;
}

export async function getRoom(code: string): Promise<Room | null> {
  const room = await redis.get<Room>(roomKey(code));
  return room;
}

export async function setRoom(code: string, room: Room): Promise<void> {
  await redis.set(roomKey(code), room, { ex: ROOM_TTL });
}

export async function deleteRoom(code: string): Promise<void> {
  await redis.del(roomKey(code));
}

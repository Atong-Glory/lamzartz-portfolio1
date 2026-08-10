import { NextResponse } from 'next/server';
import redisClient from '@/lib/redisClient';

export async function GET() {
  if (!redisClient) return NextResponse.json({ ok: false, reason: 'no redis configured' }, { status: 503 });
  try {
    const pong = await redisClient.ping();
    return NextResponse.json({ ok: pong === 'PONG' });
  } catch (err) {
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 503 });
  }
}

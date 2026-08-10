import { NextResponse } from 'next/server';
import fs from 'fs';
import redisClient from '@/lib/redisClient';

export async function POST(req: Request) {
  try {
    const res = NextResponse.json({ ok: true });
    // Clear cookie by setting Max-Age=0
    const cookie = `client_demo=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
    res.headers.set('Set-Cookie', cookie);

    // Audit log
    try {
      const entry = `${new Date().toISOString()} LOGOUT from ${req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'}`;
      console.log(entry);
      if (redisClient) {
        await redisClient.lpush('client_demo:audits', entry);
        await redisClient.ltrim('client_demo:audits', 0, 999);
      }
      if (process.env.CLIENT_DEMO_AUDIT === 'true') {
        await fs.promises.appendFile('./logs/client-demo-audit.log', entry + '\n');
      }
    } catch {}

    return res;
  } catch (err) {
    return NextResponse.json({ error: 'Internal' }, { status: 500 });
  }
}

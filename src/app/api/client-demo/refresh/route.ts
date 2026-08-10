import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import redisClient from '@/lib/redisClient';

export async function POST(req: Request) {
  try {
    const cookie = req.headers.get('cookie') || '';
    const m = cookie.match(/client_demo=([^;]+)/);
    if (!m) return NextResponse.json({ error: 'No token' }, { status: 401 });
    const token = m[1];

    const secret = process.env.CLIENT_DEMO_SECRET || 'dev-local-secret';
    try {
      const payload = jwt.verify(token, secret) as any;
      // issue new token
      const newToken = jwt.sign({ sub: 'client-demo' }, secret, { expiresIn: '7d' });
      const res = NextResponse.json({ ok: true });
      const maxAge = 60 * 60 * 24 * 7;
      const cookiePath = '/';
      res.headers.set('Set-Cookie', `client_demo=${newToken}; Path=${cookiePath}; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);

      // audit
      try {
        const entry = `${new Date().toISOString()} REFRESH token`
        if (redisClient) {
          await redisClient.lpush('client_demo:audits', entry);
          await redisClient.ltrim('client_demo:audits', 0, 999);
        }
      } catch {}

      return res;
    } catch {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: 'Internal' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import redisClient from '@/lib/redisClient';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';

    // Rate limit: either Redis-backed or in-memory fallback
    const limit = 5;
    const windowSec = 10 * 60; // 10 minutes

    if (redisClient) {
      const key = `client_demo:attempts:${ip}`;
      const count = await redisClient.incr(key);
      if (count === 1) await redisClient.expire(key, windowSec);
      if (count > limit) return NextResponse.json({ error: 'Too many attempts' }, { status: 429 });
    } else {
      // in-memory fallback
      // simple map preserved from previous implementation
      (global as any)._clientDemoAttempts = (global as any)._clientDemoAttempts || new Map();
      const attempts = (global as any)._clientDemoAttempts as Map<string, { count: number; first: number }>;
      const now = Date.now();
      const bucket = attempts.get(ip) || { count: 0, first: now };
      if (now - bucket.first > windowSec * 1000) {
        bucket.count = 0;
        bucket.first = now;
      }
      if (bucket.count >= limit) return NextResponse.json({ error: 'Too many attempts' }, { status: 429 });
    }

    const body = await req.json();
    const password = String(body.password || '');

    const expected = process.env.CLIENT_DEMO_PW;
    if (!expected) {
      return NextResponse.json({ error: 'Client demo not configured' }, { status: 500 });
    }

    if (password !== expected) {
      // increment fallback map if no redis
      if (!redisClient) {
        const attempts = (global as any)._clientDemoAttempts as Map<string, { count: number; first: number }>;
        const bucket = attempts.get(ip) || { count: 0, first: Date.now() };
        bucket.count += 1;
        attempts.set(ip, bucket);
      }

      // audit
      try {
        const entry = `${new Date().toISOString()} LOGIN_FAIL ip=${ip}\n`;
        console.log(entry.trim());
        if (process.env.CLIENT_DEMO_AUDIT === 'true') await fs.promises.appendFile('./logs/client-demo-audit.log', entry);
      } catch {}

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // valid: sign JWT
    const secret = process.env.CLIENT_DEMO_SECRET || 'dev-local-secret';
    const token = jwt.sign({ sub: 'client-demo' }, secret, { expiresIn: '7d' });

    const res = NextResponse.json({ ok: true });
    const maxAge = 60 * 60 * 24 * 7; // 7 days
    const cookiePath = '/';
    const cookie = `client_demo=${token}; Path=${cookiePath}; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
    res.headers.set('Set-Cookie', cookie);

    // reset attempts on success (redis or map)
    if (redisClient) {
      try { await redisClient.del(`client_demo:attempts:${ip}`); } catch {}
    } else {
      const attempts = (global as any)._clientDemoAttempts as Map<string, { count: number; first: number }>;
      attempts?.delete(ip);
    }

    // audit success: push to redis list or file
    try {
      const entry = `${new Date().toISOString()} LOGIN_OK ip=${ip}`;
      console.log(entry);
      if (redisClient) {
        await redisClient.lpush('client_demo:audits', entry);
        await redisClient.ltrim('client_demo:audits', 0, 999);
      }
      if (process.env.CLIENT_DEMO_AUDIT === 'true') await fs.promises.appendFile('./logs/client-demo-audit.log', entry + '\n');
    } catch {}

    return res;
  } catch (err) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

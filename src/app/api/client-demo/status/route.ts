import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function GET(req: Request) {
  try {
    const cookie = req.headers.get('cookie') || '';
    const m = cookie.match(/client_demo=([^;]+)/);
    if (!m) return NextResponse.json({ authed: false });
    const token = m[1];

    const secret = process.env.CLIENT_DEMO_SECRET || 'dev-local-secret';
    try {
      jwt.verify(token, secret);
      return NextResponse.json({ authed: true });
    } catch {
      return NextResponse.json({ authed: false });
    }
  } catch {
    return NextResponse.json({ authed: false });
  }
}

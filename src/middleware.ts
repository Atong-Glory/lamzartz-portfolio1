import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect server-side secure route(s)
  if (pathname.startsWith('/client-demo/secure') || pathname.startsWith('/client-demo/admin')) {
    try {
      const origin = req.nextUrl.origin || new URL(req.url).origin;
      const status = await fetch(`${origin}/api/client-demo/status`, { headers: { cookie: req.headers.get('cookie') || '' } });
      const body = await status.json().catch(() => ({}));
      if (!body?.authed) {
        const url = req.nextUrl.clone();
        url.pathname = '/client-demo';
        return NextResponse.redirect(url);
      }
    } catch (err) {
      const url = req.nextUrl.clone();
      url.pathname = '/client-demo';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/client-demo/secure/:path*', '/client-demo/secure'],
};

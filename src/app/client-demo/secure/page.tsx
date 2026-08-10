import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import jwt from 'jsonwebtoken';

export default function SecurePage() {
  const cookieStore = cookies();
  const token = cookieStore.get('client_demo')?.value;
  const secret = process.env.CLIENT_DEMO_SECRET || 'dev-local-secret';

  try {
    if (!token) throw new Error('no token');
    jwt.verify(token, secret);
  } catch {
    redirect('/client-demo');
  }

  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto bg-card border border-border p-6">
        <h2 className="font-heading text-xl mb-4">Client Deliverables (Protected)</h2>
        <p className="font-body text-sm text-muted-foreground mb-4">You are authenticated. This page is rendered server-side after verifying the HttpOnly cookie.</p>
        <div className="mb-4">
          <form method="post" action="/api/client-demo/logout">
            <button type="submit" className="px-3 py-2 border border-border">Logout</button>
          </form>
        </div>

        <ul className="space-y-3">
          <li className="flex items-center justify-between border-b pb-3">
            <div>
              <p className="font-heading">Project A — Structural Markup (Protected)</p>
              <p className="font-body text-xs text-muted-foreground">PDF delivered on 2026-07-01</p>
            </div>
            <div>
              <a href="/proofs/sample-structural.pdf" className="px-3 py-2 border border-border" download>Download</a>
            </div>
          </li>
        </ul>
      </div>
    </main>
  );
}

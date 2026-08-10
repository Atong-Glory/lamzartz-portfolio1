'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ClientDemo() {
  const [pw, setPw] = useState('');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    fetch('/api/client-demo/status')
      .then((r) => r.json())
      .then((b) => {
        if (!mounted) return;
        setAuthed(Boolean(b?.authed));
      })
      .catch(() => {})
      .finally(() => setChecking(false));
    return () => { mounted = false; };
  }, []);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/client-demo/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert(body.error || 'Login failed');
        return;
      }
      setAuthed(true);
      // navigate to server-protected secure page
      router.push('/client-demo/secure');
    } catch (err) {
      alert('Network error');
    }
  };

  if (checking) return <main className="min-h-screen flex items-center justify-center">Checking…</main>;

  if (!authed)
    return (
      <main className="min-h-screen flex items-center justify-center">
        <form onSubmit={handle} className="bg-card border border-border p-8">
          <h2 className="font-heading text-lg mb-4">Client Demo Login</h2>
          <label className="block mb-2 text-sm">Password</label>
          <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" className="border px-3 py-2 mb-4 w-64" />
          <div>
            <button type="submit" className="px-4 py-2 border border-border">Enter Demo</button>
          </div>
        </form>
      </main>
    );
  const handleLogout = async () => {
    await fetch('/api/client-demo/logout', { method: 'POST' });
    // reload to clear client state
    window.location.href = '/client-demo';
  };

  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto bg-card border border-border p-6">
        <h2 className="font-heading text-xl mb-4">Client Deliverables Demo</h2>
        <p className="font-body text-sm text-muted-foreground mb-4">This demo shows how deliverables and markup reviews could be surfaced to clients. It's a placeholder UI — integrate with a backend for real use.</p>

        <div className="mb-4">
          <button onClick={handleLogout} className="px-3 py-2 border border-border">Logout</button>
        </div>

        <ul className="space-y-3">
          <li className="flex items-center justify-between border-b pb-3">
            <div>
              <p className="font-heading">Project A — Structural Markup</p>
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

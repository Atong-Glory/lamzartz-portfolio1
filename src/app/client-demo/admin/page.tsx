import redisClient from '@/lib/redisClient';
import fs from 'fs';

export default async function AdminPage() {
  // Read last 100 audit entries from Redis or tail file
  let entries: string[] = [];
  if (redisClient) {
    try {
      entries = await redisClient.lrange('client_demo:audits', 0, 99) as string[];
    } catch {}
  }

  if (!entries.length) {
    try {
      const content = await fs.promises.readFile('./logs/client-demo-audit.log', 'utf-8');
      entries = content.trim().split('\n').reverse().slice(0, 100);
    } catch {}
  }

  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto bg-card border border-border p-6">
        <h2 className="font-heading text-xl mb-4">Client Demo Audit (Admin)</h2>
        <p className="font-body text-sm text-muted-foreground mb-4">Recent auth events (latest first).</p>
        <ul className="space-y-2 font-mono text-sm">
          {entries.map((e, i) => (
            <li key={i} className="border-b pb-2">{e}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}

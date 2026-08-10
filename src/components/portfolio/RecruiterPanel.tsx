'use client';

import { useEffect, useState } from 'react';

export default function RecruiterPanel() {
  const [metrics, setMetrics] = useState<{ lcp?: number; cls?: number; ttfb?: number }>({});

  useEffect(() => {
    try {
      const perf = performance.getEntriesByType('navigation')[0] as any;
      setMetrics({ lcp: Math.round((perf?.domContentLoadedEventEnd || 0)), ttfb: Math.round(perf?.responseStart || 0), cls: 0 });
    } catch {}
  }, []);

  return (
    <div className="bg-card border border-border p-4 w-80">
      <h4 className="font-heading text-sm mb-2">Recruiter Snapshot</h4>
      <ul className="text-sm text-muted-foreground">
        <li><strong>Tech:</strong> Next.js, TypeScript, Tailwind</li>
        <li><strong>LCP (approx):</strong> {metrics.lcp ?? '—'} ms</li>
        <li><strong>TTFB (approx):</strong> {metrics.ttfb ?? '—'} ms</li>
        <li><strong>Repo:</strong> <a href="https://github.com/Atong-Glory/lamzartz-portfolio1" className="text-primary">GitHub</a></li>
        <li className="mt-2"><a href="/resume.pdf" className="px-3 py-1 border border-border text-sm">Download CV</a></li>
      </ul>
    </div>
  );
}

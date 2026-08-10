'use client';

import { usePerformanceMode } from '@/lib/PerformanceModeContext';

export default function PerformanceToggle() {
  const { mode, setMode } = usePerformanceMode();

  return (
    <div className="px-4 py-2">
      <label className="font-body text-xs text-muted-foreground mr-3">Mode</label>
      <button
        onClick={() => setMode(mode === 'performance' ? 'detail' : 'performance')}
        className="border border-border px-3 py-1 text-sm"
        aria-pressed={mode === 'detail'}
      >
        {mode === 'detail' ? 'Detail' : 'Performance'}
      </button>
    </div>
  );
}

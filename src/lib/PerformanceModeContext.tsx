'use client';

import React, { createContext, useContext, useState } from 'react';

type Mode = 'performance' | 'detail';

const PerformanceModeContext = createContext<{ mode: Mode; setMode: (m: Mode) => void } | undefined>(undefined);

export function PerformanceModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>(() => {
    try {
      const v = localStorage.getItem('perfMode');
      return (v as Mode) || 'performance';
    } catch {
      return 'performance';
    }
  });

  const setModeAndStore = (m: Mode) => {
    try { localStorage.setItem('perfMode', m); } catch {}
    setMode(m);
  };

  return <PerformanceModeContext.Provider value={{ mode, setMode: setModeAndStore }}>{children}</PerformanceModeContext.Provider>;
}

export function usePerformanceMode() {
  const ctx = useContext(PerformanceModeContext);
  if (!ctx) throw new Error('usePerformanceMode must be used within PerformanceModeProvider');
  return ctx;
}

export default PerformanceModeContext;

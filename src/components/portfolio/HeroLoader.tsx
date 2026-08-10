'use client';

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { usePerformanceMode } from '@/lib/PerformanceModeContext';

const HeavyHero = dynamic(() => import('./Hero'), { ssr: false });

export default function HeroLoader() {
  const { mode } = usePerformanceMode();

  if (mode === 'detail') {
    return (
      <Suspense fallback={<div className="h-[60vh] bg-card" />}>
        <HeavyHero />
      </Suspense>
    );
  }

  // Lightweight placeholder for performance mode
  return (
    <section className="h-[40vh] flex items-center justify-center bg-card border border-border">
      <div className="text-center">
        <p className="font-heading text-lg text-foreground">Hero (Performance mode)</p>
        <p className="font-body text-sm text-muted-foreground">Canvas animation deferred — switch to Detail to enable.</p>
      </div>
    </section>
  );
}

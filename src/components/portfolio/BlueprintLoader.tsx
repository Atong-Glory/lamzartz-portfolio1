'use client';

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { usePerformanceMode } from '@/lib/PerformanceModeContext';

const HeavyBlueprint = dynamic(() => import('./BlueprintToPortrait'), { ssr: false });

export default function BlueprintLoader() {
  const { mode } = usePerformanceMode();

  if (mode === 'detail') {
    return (
      <Suspense fallback={<div className="h-[60vh] bg-card" />}>
        <HeavyBlueprint />
      </Suspense>
    );
  }

  return (
    <section className="h-[36vh] flex items-center justify-center bg-card border border-border">
      <div className="text-center">
        <p className="font-heading text-lg text-foreground">Blueprint to Portrait (Performance mode)</p>
        <p className="font-body text-sm text-muted-foreground">Scroll-driven morph deferred — switch to Detail to enable.</p>
      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';

export default function NarrationDemo({ src, transcript }: { src?: string; transcript?: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <section className="section-padding bg-card">
      <div className="max-w-4xl mx-auto px-6">
        <h3 className="font-heading text-xl text-foreground mb-4">Narration Demo</h3>
        <div className="flex gap-4 items-center mb-4">
          <audio src={src} controls onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <div className="text-sm text-muted-foreground">{playing ? 'Playing' : 'Paused'}</div>
        </div>
        {transcript && (
          <details>
            <summary className="font-body text-sm text-primary">Transcript</summary>
            <p className="font-body text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{transcript}</p>
          </details>
        )}
      </div>
    </section>
  );
}

'use client';

import { useRef, useState, useEffect } from 'react';

type Stroke = { d: string; color?: string; width?: number; duration?: number };

const demoStrokes: Stroke[] = [
  { d: 'M20 80 C 40 10, 65 10, 95 80', color: '#c9a84c', width: 2, duration: 1200 },
  { d: 'M110 80 C 130 10, 155 10, 185 80', color: '#f5f5f0', width: 2, duration: 1200 },
  { d: 'M60 120 C 90 170, 140 170, 170 120', color: '#a8a8a0', width: 2, duration: 1400 },
];

export default function LiveSketchReplay({ strokes = demoStrokes }: { strokes?: Stroke[] }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0); // 0..1 across whole sequence

  useEffect(() => {
    pathRefs.current = pathRefs.current.slice(0, strokes.length);
    // set initial dash arrays
    pathRefs.current.forEach((p) => {
      if (!p) return;
      const len = p.getTotalLength();
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = String(len);
      p.style.transition = 'none';
      p.getBoundingClientRect();
    });
  }, [strokes]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      startRef.current = null;
      return;
    }

    const total = strokes.reduce((s, st) => s + (st.duration ?? 1000), 0) / speed;

    const step = (ts: number) => {
      if (startRef.current == null) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const t = Math.min(1, elapsed / total);
      setProgress(t);

      // compute per-stroke progress and set dashoffsets
      let acc = 0;
      for (let i = 0; i < strokes.length; i++) {
        const st = strokes[i];
        const dur = (st.duration ?? 1000) / speed;
        const start = acc / total;
        const end = (acc + dur) / total;
        const p = pathRefs.current[i];
        if (!p) { acc += dur; continue; }
        const len = p.getTotalLength();
        if (t <= start) {
          p.style.strokeDashoffset = String(len);
        } else if (t >= end) {
          p.style.strokeDashoffset = '0';
        } else {
          const local = (t - start) / (end - start);
          p.style.strokeDashoffset = String(Math.max(0, len * (1 - local)));
        }
        acc += dur;
      }

      if (t < 1) rafRef.current = requestAnimationFrame(step);
      else {
        setPlaying(false);
        startRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, speed, strokes]);

  const handlePlay = () => {
    // reset dashoffsets
    pathRefs.current.forEach((p) => {
      if (!p) return;
      const len = p.getTotalLength();
      p.style.strokeDashoffset = String(len);
    });
    setProgress(0);
    setPlaying(true);
  };

  const handlePause = () => setPlaying(false);

  const downloadSVG = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    // ensure namespace and width/height attributes
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const box = svg.getBBox ? svg.getBBox() : { x: 0, y: 0, width: 200, height: 200 };
    clone.setAttribute('viewBox', `0 0 ${box.width || 200} ${box.height || 200}`);
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(clone);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sketch.svg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadPNG = async () => {
    const svg = svgRef.current;
    if (!svg) return;

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej();
    });

    const dpi = window.devicePixelRatio || 1;
    const bbox = svg.getBBox ? svg.getBBox() : { width: 200, height: 200 } as any;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round((bbox.width || 200) * dpi);
    canvas.height = Math.round((bbox.height || 200) * dpi);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpi, dpi);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background') || '#0a0a0a';
    ctx.fillRect(0, 0, bbox.width || 200, bbox.height || 200);
    ctx.drawImage(img, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'sketch.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(u);
    }, 'image/png');

    URL.revokeObjectURL(url);
  };

  return (
    <section className="section-padding bg-card">
      <div className="max-w-4xl mx-auto px-6">
        <h3 className="font-heading text-xl text-foreground mb-4">Live Sketch Replay</h3>
        <p className="font-body text-sm text-muted-foreground mb-6">Watch a pencil sketch replay as vector strokes. This demo is lightweight and accessible.</p>

        <div className="bg-background border border-border p-6 rounded-md">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={playing ? handlePause : handlePlay} className="px-3 py-2 border border-border text-sm">
              {playing ? 'Pause' : 'Play'}
            </button>
            <label className="text-sm text-muted-foreground">Speed</label>
            <input aria-label="Playback speed" type="range" min={0.5} max={2} step={0.1} value={speed} onChange={(e)=>setSpeed(Number(e.target.value))} />
            <button onClick={downloadSVG} className="px-3 py-2 border border-border text-sm">Download SVG</button>
            <button onClick={downloadPNG} className="px-3 py-2 border border-border text-sm">Download PNG</button>
            <div className="ml-auto text-sm text-muted-foreground">{Math.round(progress*100)}%</div>
          </div>

          <div className="w-full overflow-hidden">
            <svg ref={svgRef} width="100%" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              {strokes.map((s, i) => (
                <path
                  key={i}
                  ref={(el) => (pathRefs.current[i] = el)}
                  d={s.d}
                  fill="none"
                  stroke={s.color ?? '#f5f5f0'}
                  strokeWidth={s.width ?? 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

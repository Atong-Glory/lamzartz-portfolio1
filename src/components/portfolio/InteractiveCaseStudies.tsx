'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import NarrationDemo from './NarrationDemo';

const cases = [
  {
    id: 'case-struct-1',
    title: 'Structural Retrofit — Block A',
    summary: 'Detailed structural retrofit demonstrating reinforcement strategy and buildability.',
    steps: [
      { title: 'Problem', img: '/images/engineering/retrofit-01.jpg', desc: 'Existing slab needed strengthening.' },
      { title: 'Analysis', img: '/images/engineering/retrofit-02.jpg', desc: 'Finite element checks and load paths.' },
      { title: 'Drawing', img: '/proofs/sample-structural.pdf', desc: 'Annotated reinforcement drawings (PDF).' },
    ],
    pdf: '/proofs/sample-structural.pdf',
    audio: '/audio/case-struct-1.mp3',
    transcript: 'This case shows how we approached the retrofit…',
  },
  {
    id: 'case-art-1',
    title: 'Portrait Commission — Office Series',
    summary: 'A commissioned portrait series exploring texture and light.',
    steps: [
      { title: 'Sketch', img: '/images/art/portrait-01.jpg', desc: 'The initial study and composition.' },
      { title: 'Underlay', img: '/images/art/portrait-02.jpg', desc: 'Shading and tonal mapping.' },
      { title: 'Final', img: '/images/art/portrait-03.jpg', desc: 'Final pencil portrait.' },
    ],
    pdf: '/proofs/sample-portrait.pdf',
    audio: '/audio/case-art-1.mp3',
    transcript: 'The portrait series started with a single line…',
  },
];

export default function InteractiveCaseStudies() {
  const [active, setActive] = useState(cases[0].id);

  return (
    <section id="case-studies" className="section-padding bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="font-heading text-3xl text-foreground mb-6">Interactive Case Studies</h2>

        <div className="grid md:grid-cols-3 gap-6">
          <aside className="md:col-span-1">
            <ul className="space-y-3">
              {cases.map((c) => (
                <li key={c.id}>
                  <button onClick={() => setActive(c.id)} className={`w-full text-left p-3 border ${active === c.id ? 'border-primary/30' : 'border-border'}`}>
                    <p className="font-heading text-sm text-foreground">{c.title}</p>
                    <p className="font-body text-xs text-muted-foreground mt-1">{c.summary}</p>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="md:col-span-2">
            {cases.map((c) => (
              <div key={c.id} className={`${active === c.id ? 'block' : 'hidden'}`}>
                <div className="bg-card border border-border p-6 mb-4">
                  <div className="flex items-start gap-6">
                    <div className="flex-1">
                      <h3 className="font-heading text-lg text-foreground mb-2">{c.title}</h3>
                      <p className="font-body text-sm text-muted-foreground mb-4">{c.summary}</p>

                      <div className="grid md:grid-cols-3 gap-3 mb-4">
                        {c.steps.map((s, i) => (
                          <div key={i} className="bg-background border border-border p-3">
                            {s.img.endsWith('.pdf') ? (
                              <a href={s.img} className="text-primary underline" download>Download PDF</a>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={s.img} alt={s.title} className="w-full h-28 object-cover" />
                            )}
                            <p className="font-body text-xs text-muted-foreground mt-2">{s.title}</p>
                            <p className="font-body text-xs text-muted-foreground">{s.desc}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-3 items-center">
                        <a href={c.pdf} className="px-3 py-2 border border-border" download>Download Full Case PDF</a>
                        <a href={`#${c.id}`} className="px-3 py-2 border border-border">Open Details</a>
                      </div>
                    </div>

                    <div className="w-60">
                      <NarrationDemo src={c.audio} transcript={c.transcript} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

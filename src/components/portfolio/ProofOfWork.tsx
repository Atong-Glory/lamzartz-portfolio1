'use client';

export default function ProofOfWork() {
  const examples = [
    {
      title: 'Annotated Structural Drawing — Block A',
      file: '/proofs/sample-structural.pdf',
      description: 'Downloadable PDF with layer annotations and notes for constructability.',
    },
  ];

  return (
    <section className="section-padding bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <h3 className="font-heading text-xl text-foreground mb-4">Proof of Work</h3>
        <p className="font-body text-sm text-muted-foreground mb-6">Engineering deliverables and annotated drawings available for download (demo placeholders). Replace with real PDFs in <code>/public/proofs/</code>.</p>

        <div className="grid gap-4">
          {examples.map((ex) => (
            <div key={ex.title} className="bg-card border border-border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-heading text-sm text-foreground">{ex.title}</p>
                  <p className="font-body text-xs text-muted-foreground mt-1">{ex.description}</p>
                </div>
                <div className="ml-4">
                  <a href={ex.file} className="inline-block px-3 py-2 border border-border text-sm" download>
                    Download
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@pix-ui/react';

const line = 'var(--border, #e4e4e7)';
const muted = 'var(--fg2, #52525b)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';

// The Starter template, live, in the middle of the home page. The real block page
// is drawn at a desktop width and scaled to fit, with the site nav cropped off the
// top. Hovering (or tabbing to it) shows the two ways in: get the template, or open
// the live preview full screen. On touch screens the buttons stay visible.
const VW = 1280;
const VH = 800;
const NAV_CROP = 56;
const SRC = '/blocks/preview/starter/';

export function HeroStarter({ src = SRC, navCrop = NAV_CROP }: { src?: string; navCrop?: number } = {}) {
  const router = useRouter();
  const box = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);
  const [frameKey, setFrameKey] = React.useState(0);

  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / VW));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The frame reads the site's light or dark mode when it loads, so reload it when the mode changes.
  React.useEffect(() => {
    const root = document.documentElement;
    let dark = root.classList.contains('dark');
    const mo = new MutationObserver(() => {
      const now = root.classList.contains('dark');
      if (now !== dark) { dark = now; setFrameKey((k) => k + 1); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  return (
    <section id="starter" aria-labelledby="starter-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <h2 id="starter-title" className="sr-only">Starter template, live</h2>
      <div ref={box} className="hero-starter" style={{ position: 'relative', aspectRatio: `${VW} / ${VH}`, borderRadius: 14, border: `1px solid ${line}`, overflow: 'hidden', background: 'var(--bg, #fff)', boxShadow: '0 24px 60px -24px rgb(0 0 0 / 0.25)' }}>
        <iframe
          key={frameKey}
          src={src}
          title="Starter template preview"
          tabIndex={-1}
          aria-hidden="true"
          style={{ position: 'absolute', top: 0, left: 0, width: VW, height: VH + navCrop, border: 0, transformOrigin: '0 0', transform: `scale(${scale}) translateY(-${navCrop}px)`, pointerEvents: 'none' }}
        />
        <div className="hero-starter-overlay">
          <div style={{ display: 'grid', justifyItems: 'center', gap: 14, textAlign: 'center', padding: 20 }}>
            <p className="hero-starter-note" style={{ margin: 0, font: `600 clamp(16px, 2vw, 20px)/1.35 ${sans}` }}>
              A whole app on the two-level sidebar, built only from PIX
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="lg" onClick={() => router.push('/blocks/starter/')}>Get started</Button>
              <Button variant="secondary" size="lg" onClick={() => window.open(src, '_blank', 'noopener')}>Live preview</Button>
            </div>
          </div>
        </div>
      </div>
      <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 14, color: muted }}>
        The Starter template: every area, project and channel opens a real page.
      </p>
      <style>{`
        .hero-starter-overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgb(9 9 11 / 0.55); color: #fff; opacity: 0; transition: opacity 0.18s ease; }
        .hero-starter:hover .hero-starter-overlay, .hero-starter:focus-within .hero-starter-overlay { opacity: 1; }
        @media (hover: none) {
          .hero-starter-overlay { opacity: 1; place-items: end center; background: linear-gradient(to top, rgb(9 9 11 / 0.6), transparent 55%); }
          .hero-starter-note { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .hero-starter-overlay { transition: none; } }
      `}</style>
    </section>
  );
}

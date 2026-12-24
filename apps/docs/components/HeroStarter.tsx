'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, ButtonGroup } from '@pix-ui/react';
import { ThemeChips } from './ThemeChips';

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

// Pages of the template to look at, by their address in it.
const PAGES = [
  { value: '#/home/overview', label: 'The app' },
  { value: '#/sign-in', label: 'Sign in' },
  { value: '#/sign-up', label: 'Sign up' },
  { value: '#/set-up', label: 'First run' },
  { value: '#/settings/team', label: 'Team' },
  { value: '#/settings/usage', label: 'Usage' },
];

export function HeroStarter({ src = SRC, navCrop = NAV_CROP }: { src?: string; navCrop?: number } = {}) {
  const router = useRouter();
  const box = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);
  const [frame, setFrame] = React.useState({ key: 0, hash: PAGES[0].value });
  const [at, setAt] = React.useState(PAGES[0].value);
  const iframe = React.useRef<HTMLIFrameElement>(null);
  const show = (hash: string) => {
    setAt(hash);
    // Replace, so looking around doesn't fill this page's Back button.
    iframe.current?.contentWindow?.location.replace(`${src}${hash}`);
  };
  const atRef = React.useRef(at);
  React.useEffect(() => { atRef.current = at; }, [at]);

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
      if (now !== dark) { dark = now; setFrame((f) => ({ key: f.key + 1, hash: atRef.current })); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  return (
    <section id="starter" aria-labelledby="starter-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <h2 id="starter-title" className="sr-only">Starter template, live</h2>
      <div style={{ display: 'flex', justifyContent: 'safe center', overflowX: 'auto', marginBottom: 16 }}>
        <ButtonGroup label="Page of the Starter to show" items={PAGES} value={at} onChange={show} style={{ flexShrink: 0, maxWidth: 'none', width: 'max-content' }} />
      </div>
      <div ref={box} className="hero-starter" style={{ position: 'relative', aspectRatio: `${VW} / ${VH}`, borderRadius: 14, border: `1px solid ${line}`, overflow: 'hidden', background: 'var(--bg, #fff)', boxShadow: '0 24px 60px -24px rgb(0 0 0 / 0.25)' }}>
        <iframe
          key={frame.key}
          ref={iframe}
          src={`${src}${frame.hash}`}
          title="Starter template preview"
          tabIndex={-1}
          aria-hidden="true"
          style={{ position: 'absolute', top: 0, left: 0, width: VW, height: VH + navCrop, border: 0, transformOrigin: '0 0', transform: `scale(${scale}) translateY(-${navCrop}px)`, pointerEvents: 'none' }}
        />
        <div className="hero-starter-overlay">
          <div className="hero-starter-card">
            <p className="hero-starter-note" style={{ margin: 0, maxWidth: 320, font: `600 18px/1.4 ${sans}`, color: 'var(--fg1, #18181b)' }}>
              A whole app with sign in, sign up and settings, built only from PIX
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="lg" onClick={() => router.push('/blocks/starter/')}>Get started</Button>
              <Button variant="secondary" size="lg" onClick={() => window.open(`${src}${at}`, '_blank', 'noopener')}>Live preview</Button>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', justifyItems: 'center', justifyContent: 'center', gap: 12, marginTop: 22 }}>
        <p style={{ margin: 0, textAlign: 'center', fontSize: 14, color: muted }}>
          Try a theme. This page and the Starter follow. Or <Link href="/themes/" style={{ color: 'var(--fg1, #18181b)', fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: 3 }}>build your own</Link>.
        </p>
        <ThemeChips />
      </div>
      <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: 14, color: muted }}>
        The Starter template: every area, project and account page is real and has its own address.
      </p>
      <style>{`
        .hero-starter-overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgb(9 9 11 / 0.45); opacity: 0; transition: opacity 0.18s ease; }
        .hero-starter:hover .hero-starter-overlay, .hero-starter:focus-within .hero-starter-overlay { opacity: 1; }
        .hero-starter-card { display: grid; justify-items: center; gap: 16px; margin: 20px; padding: 24px 28px; text-align: center; border-radius: 12px; border: 1px solid ${line}; background: var(--surface, #fff); box-shadow: 0 16px 40px -12px rgb(0 0 0 / 0.35); }
        @media (hover: none) {
          .hero-starter-card { margin: 16px; padding: 0; border: 0; background: none; box-shadow: none; }
          .hero-starter-overlay { opacity: 1; place-items: end center; background: linear-gradient(to top, rgb(9 9 11 / 0.6), transparent 55%); }
          .hero-starter-note { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .hero-starter-overlay { transition: none; } }
      `}</style>
    </section>
  );
}

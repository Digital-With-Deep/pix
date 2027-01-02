'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, ButtonGroup } from '@pix-ui/react';
import { DEMO_PICTURES, PICTURE_SIZES, pictureFile } from '@/scripts/demo-pictures.mjs';

const muted = 'var(--fg2, #52525b)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const CODE = 'https://github.com/Digital-With-Deep/pix/tree/main/apps/docs/demos/bank';
const picture = (slug: string, size: string, theme: string) => `/demo-pictures/${pictureFile(slug, size, theme)}`;

/** The demo bank on the home page: pictures of its main pages, each one a way into the demo. */
export function HomeDemo() {
  const router = useRouter();
  const [at, setAt] = React.useState(DEMO_PICTURES[0].slug);
  const shown = DEMO_PICTURES.find((p) => p.slug === at) ?? DEMO_PICTURES[0];
  const { wide, phone } = PICTURE_SIZES;
  return (
    <section id="demo" aria-labelledby="demo-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between" style={{ marginBottom: 24 }}>
        <div style={{ minWidth: 0, maxWidth: 680 }}>
          <h2 id="demo-title" style={{ font: `700 clamp(26px, 3.4vw, 36px)/1.15 ${sans}`, letterSpacing: '-0.02em', margin: 0, textWrap: 'balance' }}>
            A whole business bank, built from PIX
          </h2>
          <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.6, color: muted }}>
            More than 90 working pages. Send money, freeze a card, pay a bill or approve an expense, and the balances and reports follow.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => router.push('/demo/bank/')}>Open the demo</Button>
          <Button variant="outline" onClick={() => window.open(CODE, '_blank', 'noopener')}>See the code</Button>
        </div>
      </div>
      <div style={{ display: 'flex', overflowX: 'auto', marginBottom: 16 }}>
        <ButtonGroup label="Page of the demo to show" items={DEMO_PICTURES.map((p) => ({ value: p.slug, label: p.label }))} value={at} onChange={setAt} style={{ flexShrink: 0, maxWidth: 'none', width: 'max-content' }} />
      </div>
      <Link href={`/demo/bank/${shown.path}`} aria-label={`Open ${shown.label} in the demo`} className="home-demo" style={{ display: 'block', borderRadius: 14, border: `1px solid ${line}`, overflow: 'hidden', background: 'var(--bg-muted, #f4f4f5)' }}>
        {['light', 'dark'].map((theme) => (
          <picture key={`${shown.slug}-${theme}`} className={theme === 'dark' ? 'hidden dark:block' : 'dark:hidden'}>
            <source media="(max-width: 640px)" srcSet={picture(shown.slug, 'phone', theme)} width={phone.width} height={phone.height} />
            <img src={picture(shown.slug, 'wide', theme)} alt={shown.alt} width={wide.width} height={wide.height} loading="lazy" decoding="async" style={{ display: 'block', width: '100%', height: 'auto' }} />
          </picture>
        ))}
      </Link>
      <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: 14, lineHeight: 1.6, color: muted, textWrap: 'balance' }}>
        Larkwell isn’t a real bank. The company, the people and every number are made up.
      </p>
      <style>{`
        .home-demo { transition: box-shadow 0.18s ease; box-shadow: 0 24px 60px -24px rgb(0 0 0 / 0.25); }
        .home-demo:hover { box-shadow: 0 28px 64px -20px rgb(0 0 0 / 0.35); }
        .home-demo:focus-visible { outline: 2px solid var(--focus-ring, #047857); outline-offset: 3px; }
        @media (prefers-reduced-motion: reduce) { .home-demo { transition: none; } }
      `}</style>
    </section>
  );
}

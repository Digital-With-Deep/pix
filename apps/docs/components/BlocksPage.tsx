import blocks from '@/registry/__generated__/blocks.json';
import { BlockViewer, type Block } from '@/components/BlockViewer';

const BLOCKS = blocks as (Block & { highlighted: string })[];

// The highlighted code is fetched by the Code tab when opened, not inlined.
function withoutHighlighted({ highlighted: _highlighted, ...block }: Block & { highlighted: string }): Block {
  return block;
}

const faint = 'var(--fg3, #78716c)';
const muted = 'var(--fg2, #52525b)';
const ink = 'var(--fg1, #1c1917)';

// The blocks page body, shared by /blocks and /blocks/<slug>/ so every block
// tab has its own link that survives a refresh.
export function BlocksPage({ slug }: { slug?: string }) {
  return (
    <main className="mx-auto w-full px-6" style={{ color: ink, paddingTop: 64, paddingBottom: 80, maxWidth: 1360 }}>
      <div style={{ font: '600 12px var(--font-mono, ui-monospace, Menlo, monospace)', letterSpacing: '0.08em', textTransform: 'uppercase', color: faint }}>Blocks</div>
      <h1 style={{ font: '700 clamp(30px, 4vw, 44px)/1.1 var(--font-sans, ui-sans-serif, system-ui)', letterSpacing: '-0.02em', margin: '12px 0 10px' }}>
        Composition patterns, built from the primitives.
      </h1>
      <p style={{ maxWidth: 640, fontSize: 17, lineHeight: 1.6, color: muted, margin: '0 0 36px' }}>
        Full product UIs assembled entirely from PIX components — no custom one-offs. Preview each at
        any size, read the source, and pull it into your app or coding agent.
      </p>
      <BlockViewer
        tabs={BLOCKS.map((b) => ({ slug: b.slug, title: b.title }))}
        block={withoutHighlighted(BLOCKS.find((b) => b.slug === slug) ?? BLOCKS[0])}
      />
    </main>
  );
}

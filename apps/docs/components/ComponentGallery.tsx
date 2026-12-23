import * as React from 'react';
import Link from 'next/link';
import gallery from '../registry/__generated__/gallery.json';
import { registry } from '../registry/__generated__';
import { GROUPS } from '../scripts/component-groups.mjs';
import { resolveEntry } from './preview-resolve.mjs';

type Card = { slug: string; url: string; title: string; description: string; count: number; preview: string | null };

// The overview of one docs group: a card per page, drawn from its first live
// example. The example is inert, so the whole card is one link. Page examples
// are drawn at desktop width and scaled down; parts are drawn near their size.
export function ComponentGallery({ group }: { group: string }) {
  const cards = (gallery as Record<string, Card[]>)[group];
  const pages = GROUPS.find((g) => g.id === group)?.base === 'examples';
  if (!cards) throw new Error(`ComponentGallery: unknown group "${group}"`);
  return (
    <ul className="not-prose component-gallery" data-kind={pages ? 'pages' : 'parts'}>
      {cards.map((c) => {
        const entry = c.preview ? resolveEntry(registry, c.preview) : null;
        return (
          <li key={c.slug} className="component-gallery-card">
            <div className="component-gallery-window" aria-hidden="true" inert>
              <div className="component-gallery-stage">
                {entry?.lang === 'tsx' ? React.createElement(entry.Component) : null}
              </div>
            </div>
            <div className="component-gallery-text">
              <Link href={c.url}>{c.title}</Link>
              <span>{c.count === 1 ? '1 example' : `${c.count} examples`}</span>
              <p>{c.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

'use client';
import { ThemedShell } from '@/components/ThemedShell';

import * as React from 'react';
import {
  AIResponse,
  Avatar,
  Badge,
  Button,
  Callout,
  Disclosure,
  InferenceChain,
  Menu,
  SearchField,
  Tree,
} from '@pix-ui/react';
import type { TreeItem, ChainRung } from '@pix-ui/react';

// ---------------------------------------------------------------------------
// Icons (Heroicons outline paths — passed straight to `iconPath` props)
// ---------------------------------------------------------------------------

const ICON = {
  dots: 'M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z',
  export:
    'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3',
  flag: 'M3 3v18M3 4.5h15l-2.25 4.5L18 13.5H3',
  folder:
    'M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z',
  doc: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  stack:
    'M6 6.878V6a2.25 2.25 0 012.25-2.25h7.5A2.25 2.25 0 0118 6v.878m-12 0c.235-.083.487-.128.75-.128h10.5c.263 0 .515.045.75.128m-12 0A2.25 2.25 0 004.5 9v.878m13.5-3A2.25 2.25 0 0119.5 9v.878m0 0a2.246 2.246 0 00-.75-.128H5.25c-.263 0-.515.045-.75.128m15 0A2.25 2.25 0 0121 12v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6c0-.98.626-1.813 1.5-2.122',
  refresh:
    'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
};

// ---------------------------------------------------------------------------
// Static demo data
// ---------------------------------------------------------------------------

// The collection tree scopes the search. Retrieved sources (below) come from
// the collections marked with a count of hits.
const COLLECTIONS: TreeItem[] = [
  {
    id: 'all', label: 'Knowledge base', iconPath: ICON.stack, collapsible: false, badge: '2,148', selectable: true,
    children: [
      {
        id: 'kb-prod', label: 'Product docs', iconPath: ICON.folder, badge: 612, selectable: true,
        children: [
          { id: 'kb-prod-data', label: 'Data handling', iconPath: ICON.doc, badge: 84, unread: true },
          { id: 'kb-prod-bill', label: 'Billing and plans', iconPath: ICON.doc, badge: 71 },
        ],
      },
      {
        id: 'kb-eng', label: 'Engineering', iconPath: ICON.folder, badge: 940, selectable: true, defaultExpanded: false,
        children: [
          { id: 'kb-eng-run', label: 'Runbooks', iconPath: ICON.doc, badge: 203 },
          { id: 'kb-eng-adr', label: 'Architecture decisions', iconPath: ICON.doc, badge: 158 },
        ],
      },
      {
        id: 'kb-pol', label: 'Policies', iconPath: ICON.folder, badge: 318, selectable: true,
        children: [{ id: 'kb-pol-ret', label: 'Retention and privacy', iconPath: ICON.doc, badge: 46, unread: true }],
      },
      { id: 'kb-chg', label: 'Changelog', iconPath: ICON.doc, badge: 278 },
    ],
  },
];

function findCollection(items: TreeItem[], id: string): TreeItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    const hit = item.children ? findCollection(item.children, id) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

interface SourceChunk {
  id: string;
  doc: string;
  collection: string;
  score: number;
  passage: string;
}

const SOURCE_CHUNKS: SourceChunk[] = [
  {
    id: 'chunk-4471',
    doc: 'data-retention-policy.md#customer-uploads',
    collection: 'Policies · Retention and privacy',
    score: 0.94,
    passage:
      'Customer-uploaded files are retained for 30 days after the owning workspace is deleted, then purged from primary storage and from backups within the following 7-day backup cycle. Uploads tied to an active workspace are retained indefinitely unless the customer requests deletion.',
  },
  {
    id: 'chunk-2098',
    doc: 'trust-center-faq.md#storage',
    collection: 'Product docs · Data handling',
    score: 0.89,
    passage:
      'Files are stored in the region selected at workspace creation. We do not use customer uploads to train models. Deletion requests are processed within 30 days to allow backup cycles to complete.',
  },
  {
    id: 'chunk-3312',
    doc: 'runbook-data-deletion.md#manual-purge',
    collection: 'Engineering · Runbooks',
    score: 0.81,
    passage:
      'For a manual purge request (legal hold lifted, GDPR Article 17), run `purge_uploads --workspace <id> --confirm`. This bypasses the normal 30-day grace window and removes objects from primary storage immediately; backup purge still completes on its 7-day cycle.',
  },
  {
    id: 'chunk-1187',
    doc: 'changelog-2026-07.md#retention-window',
    collection: 'Changelog',
    score: 0.72,
    passage:
      'Shortened the default upload retention grace window from 60 to 30 days following the April data-handling review. Workspaces on a legacy contract keep the 60-day window until renewal.',
  },
];

const CHAIN: ChainRung[] = [
  { label: 'Retrieval', value: 'kb-pol-ret, kb-prod-data', meta: 'top_k = 12 · hybrid search · 230ms' },
  { label: 'Rerank', value: 'cross-encoder-v3', meta: '12 → 4 passages kept' },
  { label: 'Synthesis', value: 'atlas-rag-2', meta: 'grounded generation, citations required' },
  { label: 'Answer', value: 'confidence = high', meta: '4 of 4 claims traced to a cited passage' },
];

// ---------------------------------------------------------------------------
// Small local building blocks
// ---------------------------------------------------------------------------

function SourceCard({ chunk }: { chunk: SourceChunk }) {
  const tone = chunk.score >= 0.85 ? 'success' : chunk.score >= 0.75 ? 'accent' : 'neutral';
  return (
    <div
      className="rounded-lg"
      style={{ border: '1px solid var(--border, #e4e4e7)', backgroundColor: 'var(--surface, #ffffff)' }}
    >
      <Disclosure
        variant="row"
        title={
          <span className="flex min-w-0 items-center gap-2">
            <span className="shrink-0">
              <Badge tone={tone} size="sm">
                {chunk.score.toFixed(2)}
              </Badge>
            </span>
            <span
              className="truncate"
              style={{
                fontFamily: 'var(--font-mono, ui-monospace, Menlo, monospace)',
                fontSize: 12,
                color: 'var(--fg1, #1c1917)',
              }}
              title={chunk.doc}
            >
              {chunk.doc}
            </span>
          </span>
        }
        meta={chunk.collection}
      >
        <p
          className="px-3 pb-3 text-[13px] leading-relaxed"
          style={{ color: 'var(--fg2, #44403c)' }}
        >
          {chunk.passage}
        </p>
        <p
          className="px-3 pb-3 text-[11px]"
          style={{ color: 'var(--fg3, #78716c)', fontFamily: 'var(--font-mono, ui-monospace, Menlo, monospace)' }}
        >
          {chunk.id}
        </p>
      </Disclosure>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function AtlasPageInner() {
  const [scope, setScope] = React.useState('all');
  const scopeName = String(findCollection(COLLECTIONS, scope)?.label ?? 'Knowledge base');
  return (
    <div
      className="flex w-full flex-col"
      style={{
        height: 'calc(100dvh - 3.5rem)',
        minHeight: '560px',
        backgroundColor: 'var(--bg, #ffffff)',
        color: 'var(--fg1, #1c1917)',
      }}
    >
      {/* Top bar */}
      <header
        className="flex shrink-0 items-center justify-between gap-3 px-4 py-2.5"
        style={{ borderBottom: '1px solid var(--border, #e7e5e4)' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold" style={{ color: 'var(--fg1, #1c1917)' }}>
            Atlas
          </span>
          <Badge tone="outline" size="md">
            Knowledge assistant
          </Badge>
        </div>
        <div className="min-w-0 flex-1 px-4">
          <SearchField
            placeholder="Ask the knowledge base…"
            defaultValue="What's our data retention window for customer uploads?"
            shortcut="⌘K"
            width="100%"
            savedSearches={['Retention window for uploads', 'SOC 2 renewal date', 'On-call escalation policy']}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <Menu
            align="end"
            trigger={<Button variant="ghost" iconPath={ICON.dots} />}
            items={[
              { label: 'Export answer', iconPath: ICON.export, onSelect: () => {} },
              { label: 'Flag as inaccurate', iconPath: ICON.flag, tone: 'danger', onSelect: () => {} },
            ]}
          />
          <Avatar name="Priya Nair" size="sm" tone="accent" />
        </div>
      </header>

      {/* Three-column layout */}
      <div className="flex min-w-0 flex-1 overflow-hidden">
        {/* Left panel — collections, hidden below lg */}
        <aside
          className="hidden w-[248px] shrink-0 flex-col gap-3 overflow-y-auto p-3 lg:flex"
          style={{
            backgroundColor: 'var(--surface-alt, #fafaf9)',
            borderRight: '1px solid var(--border, #e7e5e4)',
          }}
        >
          <div
            className="flex items-baseline justify-between px-2 pt-1"
            style={{ font: '600 10px var(--font-mono, ui-monospace, monospace)', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg3, #78716c)' }}
          >
            <span>Collections</span>
            <span style={{ letterSpacing: 0, textTransform: 'none' }}>Search scope</span>
          </div>
          <Tree items={COLLECTIONS} label="Collections" size="sm" selectedId={scope} onSelect={(id) => setScope(id)} />
        </aside>

        {/* Center — answer column */}
        <div className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-[640px] flex-col gap-4 px-4 py-6">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--fg1, #1c1917)' }}>
                What&apos;s our data retention window for customer uploads?
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--fg3, #78716c)' }}>
                {scope === 'all'
                  ? 'Searched 2,148 documents across 4 collections · 230ms'
                  : `Searched all 4 collections · 230ms. Your next question searches ${scopeName} only.`}
              </p>
            </div>

            <Callout tone="truth" title="Answer is grounded in 4 sources">
              Every claim below maps to a retrieved passage. Expand a source on the right to read the
              exact text the answer draws from.
            </Callout>

            <AIResponse
              status="done"
              model="atlas-rag-2"
              duration="1.4s"
              tokens="212 tokens"
              text={
                "Customer uploads are retained for 30 days after the owning workspace is deleted, then purged from primary storage and backups within the following backup cycle [1]. While a workspace is active, its uploads are kept indefinitely unless the customer asks for deletion [1][2].\n\nThis window was shortened from 60 to 30 days in July following a data-handling review [4] — accounts still on a legacy contract keep the 60-day window until renewal [4]. A legal hold or GDPR Article 17 request can trigger an immediate manual purge instead of waiting out the grace window [3]."
              }
              citations={[
                { label: 'data-retention-policy.md', note: 'Customer uploads, 30-day grace window', href: '#' },
                { label: 'trust-center-faq.md', note: 'Storage region and deletion SLA', href: '#' },
                { label: 'runbook-data-deletion.md', note: 'Manual purge procedure', href: '#' },
                { label: 'changelog-2026-07.md', note: 'Retention window shortened from 60 to 30 days', href: '#' },
              ]}
              onCopy={() => {}}
              onFeedback={() => {}}
            />

            <InferenceChain
              title="Retrieval to answer"
              chain={CHAIN}
              findings={[
                'Top passage (data-retention-policy.md) and the changelog entry agree on the 30-day figure; the legacy-contract exception is only stated in the changelog.',
              ]}
              assertions={['grounded_in_sources', 'no_unsupported_claims']}
              deficiency="none"
              deficiencyNote="All four cited passages support the answer; no unsupported claims were produced."
            />
          </div>
        </div>

        {/* Right panel — retrieved sources, hidden below lg */}
        <aside
          className="hidden w-[320px] shrink-0 flex-col gap-2.5 overflow-y-auto p-3 lg:flex"
          style={{
            backgroundColor: 'var(--surface-alt, #fafaf9)',
            borderLeft: '1px solid var(--border, #e7e5e4)',
          }}
        >
          <div className="flex items-center justify-between px-0.5">
            <span
              className="text-[11px] font-semibold uppercase"
              style={{ letterSpacing: '0.06em', color: 'var(--fg3, #78716c)' }}
            >
              Retrieved sources
            </span>
            <Button variant="ghost" size="sm" iconPath={ICON.refresh} />
          </div>
          {SOURCE_CHUNKS.map((chunk) => (
            <SourceCard key={chunk.id} chunk={chunk} />
          ))}
        </aside>
      </div>
    </div>
  );
}

export default function AtlasExample() {
  return (
    <ThemedShell>
      <AtlasPageInner />
    </ThemedShell>
  );
}

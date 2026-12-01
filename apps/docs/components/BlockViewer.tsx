'use client';
import * as React from 'react';
import Link from 'next/link';
import { CodeBlock } from './CodeBlock';

type Handoff = { registryUrl: string; shadcn: string; prompt: string; claude: string; codex: string; cursor: string };
export type Block = {
  slug: string; title: string; kind: string; blurb: string; parts: string[]; source: string; codePath: string;
  target: string; previewPath: string; sourcePath: string; handoff: Handoff;
};
export type BlockTab = { slug: string; title: string };

const faint = 'var(--fg3, #78716c)';
const muted = 'var(--fg2, #52525b)';
const ink = 'var(--fg1, #1c1917)';
const line = 'var(--border, #e4e4e7)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

const NAV_CROP = 56; // hide the site nav inside the preview iframe
const PREVIEW_H = 680;

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', width: '100%' },
  { id: 'tablet', label: 'Tablet', width: 834 },
  { id: 'mobile', label: 'Mobile', width: 390 },
] as const;

function Icon({ d, size = 15 }: { d: React.ReactNode; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
}
const ICONS = {
  desktop: <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>,
  tablet: <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M12 18h.01" /></>,
  mobile: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M12 18h.01" /></>,
  refresh: <><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></>,
  external: <><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  github: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />,
};

function ToolbarBtn({ title, active, onClick, children, href }: { title: string; active?: boolean; onClick?: () => void; children: React.ReactNode; href?: string }) {
  const style: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 6,
    border: '1px solid transparent', background: active ? 'var(--surface-alt, #fafaf9)' : 'transparent',
    color: active ? ink : muted, cursor: 'pointer', textDecoration: 'none',
  };
  if (href) return <a title={title} aria-label={title} href={href} target="_blank" rel="noreferrer" style={style}>{children}</a>;
  return <button type="button" title={title} aria-label={title} aria-pressed={active} onClick={onClick} style={style}>{children}</button>;
}

type HandoffItem = { id: string; label: string; hint: string; copy?: string; href?: string; done: string };

function handoffItems(h: Handoff): HandoffItem[] {
  return [
    { id: 'prompt', label: 'Copy prompt', hint: 'Paste into Claude Code, Codex, Cursor or any coding agent', copy: h.prompt, done: 'Prompt copied. Paste it into your coding agent.' },
    { id: 'claude', label: 'Copy Claude Code command', hint: 'Starts Claude Code in your project with the prompt', copy: h.claude, done: 'Claude Code command copied. Run it in your project folder.' },
    { id: 'codex', label: 'Copy Codex command', hint: 'Starts the Codex CLI in your project with the prompt', copy: h.codex, done: 'Codex command copied. Run it in your project folder.' },
    { id: 'cursor', label: 'Open in Cursor', hint: 'Opens Cursor with the prompt filled in for you to send', href: h.cursor, done: 'Opening Cursor.' },
    { id: 'shadcn', label: 'Copy shadcn command', hint: 'Adds the block file without an agent', copy: h.shadcn, done: 'shadcn command copied. Run it in your project folder.' },
  ];
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// "Use this template": hands the block to the user's coding agent. Every
// option carries the same prompt, which installs the block from the PIX
// registry (r/block-<slug>.json) and points the agent at llms.txt and the MCP
// server for props.
function UseTemplate({ block }: { block: Block }) {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const rootRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<(HTMLElement | null)[]>([]);
  const items = handoffItems(block.handoff);
  const menuId = `use-template-${block.slug}`;

  React.useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const onDoc = (e: MouseEvent) => { if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  React.useEffect(() => {
    if (!status) return;
    const t = window.setTimeout(() => setStatus(''), 4000);
    return () => window.clearTimeout(t);
  }, [status]);

  const close = (refocus = true) => { setOpen(false); if (refocus) buttonRef.current?.focus(); };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    const move = (to: number) => { e.preventDefault(); itemRefs.current[(to + items.length) % items.length]?.focus(); };
    if (e.key === 'ArrowDown') move(i + 1);
    else if (e.key === 'ArrowUp') move(i - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(items.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') setOpen(false);
  };

  const choose = async (item: HandoffItem) => {
    close();
    if (item.copy) setStatus((await copyText(item.copy)) ? item.done : 'Could not copy. Open the Code tab and copy from there.');
    else setStatus(item.done);
  };

  const rowStyle: React.CSSProperties = {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, width: '100%', padding: '8px 10px', border: 0, borderRadius: 6,
    background: 'transparent', color: ink, textAlign: 'left', textDecoration: 'none', cursor: 'pointer', font: '500 13px var(--font-sans, ui-sans-serif, system-ui)',
  };

  return (
    <div ref={rootRef} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span role="status" aria-live="polite" style={{ fontSize: 13, color: muted }}>{status}</span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 10px 0 12px', borderRadius: 6, cursor: 'pointer',
          border: '1px solid var(--zinc-900, #18181b)', background: 'var(--zinc-900, #18181b)', color: 'var(--fg-inverse, #ffffff)',
          font: '500 13px var(--font-sans, ui-sans-serif, system-ui)',
        }}
      >
        Use this template <Icon d={ICONS.chevron} size={14} />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={`Use the ${block.title} template`}
          onKeyDown={onMenuKey}
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 50, width: 320, padding: 4, borderRadius: 8,
            background: 'var(--surface, #ffffff)', border: `1px solid ${line}`,
            boxShadow: '0 8px 24px rgb(24 24 27 / 0.12), 0 2px 6px rgb(24 24 27 / 0.06)',
          }}
        >
          {items.map((item, i) => {
            const body = (
              <>
                <span>{item.label}</span>
                <span style={{ fontSize: 12, fontWeight: 400, color: muted }}>{item.hint}</span>
              </>
            );
            const hover = {
              onMouseEnter: (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.background = 'var(--surface-alt, #f4f4f5)'; },
              onMouseLeave: (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.background = 'transparent'; },
              onFocus: (e: React.FocusEvent<HTMLElement>) => { e.currentTarget.style.background = 'var(--surface-alt, #f4f4f5)'; },
              onBlur: (e: React.FocusEvent<HTMLElement>) => { e.currentTarget.style.background = 'transparent'; },
            };
            return item.href ? (
              <a key={item.id} ref={(el) => { itemRefs.current[i] = el; }} role="menuitem" tabIndex={-1} href={item.href} target="_blank" rel="noreferrer"
                onClick={() => { void choose(item); }} style={rowStyle} {...hover}>{body}</a>
            ) : (
              <button key={item.id} ref={(el) => { itemRefs.current[i] = el; }} role="menuitem" tabIndex={-1} type="button"
                onClick={() => { void choose(item); }} style={rowStyle} {...hover}>{body}</button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

// Fetch a block's Shiki-highlighted HTML the first time its Code tab opens.
// Until it arrives (or if it fails) CodeBlock shows the plain source.
const codeCache = new Map<string, string>();
function useHighlightedCode(path: string | null) {
  const [, setLoaded] = React.useState(0);
  React.useEffect(() => {
    if (!path || codeCache.has(path)) return;
    const ctrl = new AbortController();
    fetch(path, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((text) => { codeCache.set(path, text); setLoaded((n) => n + 1); })
      .catch(() => {});
    return () => ctrl.abort();
  }, [path]);
  return path ? codeCache.get(path) : undefined;
}

// `tabs` lists every block; `block` is the selected one. The page passes only
// the selected block's source and highlighted code, so the browser never
// downloads all fifteen blocks' code to show one.
export function BlockViewer({ tabs, block }: { tabs: BlockTab[]; block: Block }) {
  const slug = block.slug;
  const [tab, setTab] = React.useState<'preview' | 'code'>('preview');
  const highlighted = useHighlightedCode(tab === 'code' ? block.codePath : null);
  const [viewport, setViewport] = React.useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [nonce, setNonce] = React.useState(0);
  const vp = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];
  const src = block.previewPath;

  const tabBtn = (id: 'preview' | 'code', label: string) => (
    <button type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
      style={{ font: '500 13px var(--font-sans, ui-sans-serif, system-ui)', padding: '5px 12px', borderRadius: 6, border: 0, cursor: 'pointer', background: tab === id ? 'var(--surface, #fff)' : 'transparent', color: tab === id ? ink : muted, boxShadow: tab === id ? '0 1px 2px rgb(0 0 0 / 0.06)' : 'none' }}>
      {label}
    </button>
  );

  return (
    <div>
      {/* Block selector: each tab is a link to /blocks/<slug>/, so a block can be bookmarked and shared */}
      <nav aria-label="Blocks" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20, borderBottom: `1px solid ${line}` }}>
        {tabs.map((b) => (
          <Link key={b.slug} href={`/blocks/${b.slug}/`} scroll={false} aria-current={slug === b.slug ? 'page' : undefined}
            style={{ font: `500 14px var(--font-sans, ui-sans-serif, system-ui)`, padding: '8px 4px', marginBottom: -1, borderBottom: `2px solid ${slug === b.slug ? ink : 'transparent'}`, color: slug === b.slug ? ink : faint, textDecoration: 'none', marginRight: 16 }}>
            {b.title}
          </Link>
        ))}
      </nav>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <div style={{ display: 'inline-flex', gap: 2, padding: 3, borderRadius: 8, background: 'var(--surface-alt, #fafaf9)', border: `1px solid ${line}` }}>
            {tabBtn('preview', 'Preview')}{tabBtn('code', 'Code')}
          </div>
          <span style={{ fontSize: 14, color: muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span style={{ color: ink, fontWeight: 500 }}>{block.title}</span> — {block.kind}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {VIEWPORTS.map((v) => (
            <ToolbarBtn key={v.id} title={v.label} active={viewport === v.id} onClick={() => setViewport(v.id)}>
              <Icon d={ICONS[v.id]} />
            </ToolbarBtn>
          ))}
          <span style={{ width: 1, height: 18, background: line, margin: '0 4px' }} />
          <ToolbarBtn title="Refresh" onClick={() => setNonce((n) => n + 1)}><Icon d={ICONS.refresh} /></ToolbarBtn>
          <ToolbarBtn title="Open full screen in a new tab" href={src}><Icon d={ICONS.external} /></ToolbarBtn>
          <ToolbarBtn title="View source on GitHub" href={`https://github.com/Digital-With-Deep/pix/blob/main/${block.sourcePath}`}><Icon d={ICONS.github} /></ToolbarBtn>
          <span style={{ width: 1, height: 18, background: line, margin: '0 6px 0 4px' }} />
          <UseTemplate key={block.slug} block={block} />
        </div>
      </div>

      {/* Body */}
      {tab === 'preview' ? (
        <div style={{ border: `1px solid ${line}`, borderRadius: 12, overflow: 'hidden', background: 'var(--surface-alt, #fafaf9)', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: vp.width, maxWidth: '100%', height: PREVIEW_H, overflow: 'hidden', background: 'var(--bg, #fff)', transition: 'width 0.2s ease', borderLeft: vp.width === '100%' ? 'none' : `1px solid ${line}`, borderRight: vp.width === '100%' ? 'none' : `1px solid ${line}` }}>
            <iframe
              key={`${block.slug}-${viewport}-${nonce}`}
              src={src}
              title={`${block.title} preview`}
              style={{ width: '100%', height: PREVIEW_H + NAV_CROP, marginTop: -NAV_CROP, border: 0, display: 'block' }}
            />
          </div>
        </div>
      ) : (
        <div style={{ maxHeight: PREVIEW_H, overflow: 'auto', borderRadius: 12, border: `1px solid ${line}` }}>
          <CodeBlock code={block.source} highlighted={highlighted} filename={block.target} embedded />
        </div>
      )}

      {/* Parts */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
        <span style={{ font: `11px ${mono}`, color: faint, alignSelf: 'center', marginRight: 2 }}>Built from</span>
        {block.parts.map((p) => (
          <span key={p} style={{ font: `11px ${mono}`, color: muted, padding: '2px 7px', borderRadius: 4, border: `1px solid ${line}`, background: 'var(--surface, #fff)' }}>{p}</span>
        ))}
      </div>
    </div>
  );
}

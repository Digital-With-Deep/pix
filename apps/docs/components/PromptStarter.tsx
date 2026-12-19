'use client';
import * as React from 'react';
import Link from 'next/link';
import { Button } from '@pix-ui/react';
import { MicIcon, SendIcon, SparklesIcon } from '@pix-ui/icons';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const field = 'var(--border-field, #8b8580)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const SITE = 'https://pixui.digitalwithdeep.com';

// A conversation starter on the home page: say or type the interface you want, and
// get a prompt for your coding agent that builds it with PIX, plus the block that
// is the closest starting point. Voice input uses the browser's own speech
// recognition (Chrome, Edge and Safari); where there is none, the mic is disabled
// and says why.

const IDEAS = [
  'An approvals inbox for agent actions',
  'A chat assistant that cites its sources',
  'An eval dashboard for my prompts',
  'An app with a two-level sidebar',
];

// The block that best matches what someone asked for, by the words in it.
const MATCHES: { slug: string; title: string; words: RegExp }[] = [
  { slug: 'approvals', title: 'Approvals', words: /approv|human in the loop|review queue|inbox/i },
  { slug: 'lumen', title: 'Lumen', words: /chat|assistant|cite|citation|source|conversation/i },
  { slug: 'proofbench', title: 'Proofbench', words: /eval|benchmark|score|test/i },
  { slug: 'beacon', title: 'Beacon', words: /monitor|observab|latency|cost|metric/i },
  { slug: 'atlas', title: 'Atlas', words: /rag|knowledge|retriev|search|docs/i },
  { slug: 'forge', title: 'Forge', words: /prompt|playground|model/i },
  { slug: 'sentinel', title: 'Sentinel', words: /agent run|trace|guardrail|console/i },
  { slug: 'starter', title: 'Starter', words: /sidebar|app|dashboard|workspace|starter|navigation/i },
];

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};

function getRecognition(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noSubscribe = () => () => {};

function promptFor(text: string) {
  return [
    `Build this interface with PIX, the design system for AI products: ${text.trim().replace(/\s+/g, ' ')}.`,
    'Install @pix-ui/react, import "@pix-ui/react/styles.css" once at the app root, and use only PIX components and tokens.',
    `Read ${SITE}/llms.txt for the components and their props, and start from the closest block on ${SITE}/blocks.`,
  ].join(' ');
}

export function PromptStarter() {
  const [text, setText] = React.useState('');
  const [sent, setSent] = React.useState<string | null>(null);
  const [listening, setListening] = React.useState(false);
  // Whether this browser has speech recognition; assumed yes while rendering on the server.
  const voiceOk = React.useSyncExternalStore(noSubscribe, () => !!getRecognition(), () => true);
  const [note, setNote] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const rec = React.useRef<Recognition | null>(null);
  const base = React.useRef('');
  const area = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => () => rec.current?.abort(), []);

  const stopVoice = () => { rec.current?.stop(); };
  const startVoice = () => {
    const R = getRecognition();
    if (!R) return;
    const r = new R();
    r.lang = navigator.language || 'en-US';
    r.interimResults = true;
    r.continuous = false;
    base.current = text ? text.replace(/\s*$/, ' ') : '';
    r.onresult = (e) => {
      let said = '';
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setText(base.current + said);
    };
    r.onerror = (e) => {
      setNote(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Allow microphone access in your browser to talk to it.'
        : e.error === 'no-speech' ? 'I didn’t hear anything. Try again.' : 'Voice input stopped. You can type instead.');
    };
    r.onend = () => { setListening(false); rec.current = null; area.current?.focus(); };
    rec.current = r;
    setNote('');
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  };

  const submit = (value = text) => {
    if (!value.trim()) return;
    stopVoice();
    setSent(value.trim());
    setCopied(false);
  };

  const prompt = sent ? promptFor(sent) : '';
  const match = sent ? MATCHES.find((m) => m.words.test(sent)) ?? MATCHES[MATCHES.length - 1] : null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); } catch { setCopied(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: '28px auto 0', textAlign: 'left' }}>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}
        style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: 8, borderRadius: 16, border: `1px solid ${field}`, background: 'var(--surface, #fff)', boxShadow: '0 12px 32px -18px rgb(0 0 0 / 0.3)' }}>
        <span aria-hidden style={{ display: 'grid', placeItems: 'center', width: 36, height: 40, color: faint, flexShrink: 0 }}><SparklesIcon size={18} animation="intent" /></span>
        <label htmlFor="pix-start" className="sr-only">Describe the interface you want to build</label>
        <textarea id="pix-start" ref={area} value={text} rows={1}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          placeholder={listening ? 'Listening…' : 'Describe the AI interface you want to build'}
          style={{ flex: 1, minWidth: 0, minHeight: 40, maxHeight: 160, resize: 'none', border: 0, outline: 'none', background: 'transparent', padding: '10px 0', font: `400 16px/1.25 ${sans}`, color: ink, fieldSizing: 'content' } as React.CSSProperties} />
        <button type="button" onClick={() => (listening ? stopVoice() : startVoice())} disabled={!voiceOk}
          aria-pressed={listening} aria-label={listening ? 'Stop voice input' : 'Speak your idea'}
          title={voiceOk ? (listening ? 'Stop voice input' : 'Speak your idea') : 'Voice input isn’t available in this browser'}
          className="pix-start-btn"
          style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 999, border: `1px solid ${listening ? 'transparent' : line}`, flexShrink: 0,
            background: listening ? 'var(--red-600, #dc2626)' : 'transparent', color: listening ? '#fff' : muted, cursor: voiceOk ? 'pointer' : 'not-allowed', opacity: voiceOk ? 1 : 0.5 }}>
          <MicIcon size={18} animation={listening ? 'pulse' : undefined} />
        </button>
        <button type="submit" disabled={!text.trim()} aria-label="Get my prompt" title="Get my prompt" className="pix-start-btn"
          style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 999, border: 0, flexShrink: 0,
            background: text.trim() ? 'var(--fg1, #18181b)' : 'var(--bg-muted, #f4f4f5)', color: text.trim() ? 'var(--fg-inverse, #fff)' : faint, cursor: text.trim() ? 'pointer' : 'default' }}>
          <SendIcon size={18} />
        </button>
      </form>
      <p aria-live="polite" style={{ minHeight: 0, margin: note || listening ? '8px 4px 0' : 0, fontSize: 13, color: listening ? muted : 'var(--warning-fg, #92400e)' }}>
        {listening ? 'Listening. Tap the mic again when you’re done.' : note}
      </p>

      {!sent ? (
        <div className="flex flex-wrap justify-center gap-2" style={{ marginTop: 14 }}>
          {IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => { setText(idea); submit(idea); }} className="pix-start-chip"
              style={{ padding: '6px 12px', borderRadius: 999, border: `1px solid ${line}`, background: 'var(--surface, #fff)', color: muted, font: `500 13px ${sans}`, cursor: 'pointer' }}>
              {idea}
            </button>
          ))}
        </div>
      ) : (
        <div role="region" aria-label="Your prompt" style={{ marginTop: 14, padding: 16, borderRadius: 12, border: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)' }}>
          <div style={{ fontSize: 13, color: faint, marginBottom: 6 }}>Your prompt for Claude Code, Codex or Cursor</div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: ink }}>{prompt}</p>
          <div className="flex flex-wrap items-center gap-2" style={{ marginTop: 12 }}>
            <Button variant="primary" size="sm" onClick={copy}>{copied ? 'Copied' : 'Copy prompt'}</Button>
            <Button variant="outline" size="sm" onClick={() => window.open(`https://claude.ai/new?${new URLSearchParams({ q: prompt })}`, '_blank', 'noopener')}>Open in Claude</Button>
            <Button variant="outline" size="sm" onClick={() => window.open(`https://cursor.com/link/prompt?${new URLSearchParams({ text: prompt })}`, '_blank', 'noopener')}>Open in Cursor</Button>
            <Button variant="ghost" size="sm" onClick={() => { setSent(null); setText(''); area.current?.focus(); }}>Start over</Button>
          </div>
          {match ? (
            <p style={{ margin: '12px 0 0', fontSize: 13, color: muted }}>
              Closest starting point: <Link href={`/blocks/${match.slug}/`} style={{ color: ink, fontWeight: 600 }}>the {match.title} block</Link>
            </p>
          ) : null}
          <span aria-live="polite" className="sr-only">{copied ? 'Prompt copied' : ''}</span>
        </div>
      )}
      <style>{`
        .pix-start-btn:focus-visible, .pix-start-chip:focus-visible { outline: 2px solid var(--focus-ring, #047857); outline-offset: 2px; }
        .pix-start-chip:hover { color: var(--fg1, #18181b) !important; border-color: var(--fg3, #78716c) !important; }
        form:has(#pix-start:focus-visible) { box-shadow: 0 0 0 2px var(--focus-ring, #047857) !important; }
      `}</style>
    </div>
  );
}

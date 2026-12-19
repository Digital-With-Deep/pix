'use client';
import * as React from 'react';
import { Button } from '@pix-ui/react';

type Handoff = { prompt: string; claude: string; codex: string; cursor: string; shadcn?: string };

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

// The ways to hand a prompt to a coding agent: copy it, copy a command that
// starts Claude Code or Codex with it, open it in Cursor, or copy the shadcn
// command. Says what was copied and where to paste it.
export function HandoffButtons({ handoff, size = 'sm' }: { handoff: Handoff; size?: 'sm' | 'md' }) {
  const [said, setSaid] = React.useState('');
  const copy = async (text: string, done: string) => setSaid((await copyText(text)) ? done : 'Copy didn’t work here. Select the text and copy it instead.');
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" size={size} onClick={() => copy(handoff.prompt, 'Prompt copied. Paste it into Claude Code, Codex, Cursor or any coding agent.')}>Copy prompt</Button>
        <Button variant="outline" size={size} onClick={() => copy(handoff.claude, 'Claude Code command copied. Run it in your project folder.')}>Claude Code</Button>
        <Button variant="outline" size={size} onClick={() => copy(handoff.codex, 'Codex command copied. Run it in your project folder.')}>Codex</Button>
        <Button variant="outline" size={size} onClick={() => { window.open(handoff.cursor, '_blank', 'noopener'); setSaid('Opening Cursor with the prompt filled in.'); }}>Cursor</Button>
        {handoff.shadcn ? <Button variant="ghost" size={size} onClick={() => copy(handoff.shadcn!, 'shadcn command copied. Run it in your project folder.')}>shadcn</Button> : null}
      </div>
      <p aria-live="polite" style={{ margin: said ? '8px 0 0' : 0, fontSize: 13, color: 'var(--fg2, #52525b)' }}>{said}</p>
    </div>
  );
}

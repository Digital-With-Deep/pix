'use client';
import * as React from 'react';
import { palette } from '@/lib/tailwind-palette';
import { THEME_PRESETS, DEFAULT_THEME, sameTheme } from '@/lib/theme-compute';
import { saveTheme, useThemeChoice } from '@/lib/use-pix-theme';

const line = 'var(--border, #e4e4e7)';

/** The ready-made themes as chips. Pressing one saves it, so the page, the Starter and the blocks follow. */
export function ThemeChips({ notes = false }: { notes?: boolean }) {
  const now = useThemeChoice() ?? DEFAULT_THEME;
  return (
    <div role="group" aria-label="Themes" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: notes ? 'flex-start' : 'center' }}>
      {THEME_PRESETS.map((p) => {
        const on = sameTheme(now, p.theme);
        return (
          <button key={p.id} type="button" className="theme-chip" aria-pressed={on} onClick={() => saveTheme(p.theme)}
            style={{ display: 'flex', alignItems: 'center', gap: 9, padding: notes ? '9px 14px' : '6px 12px', borderRadius: notes ? 8 : 999, border: `1px solid ${on ? 'var(--fg1, #18181b)' : line}`, boxShadow: on ? 'inset 0 0 0 1px var(--fg1, #18181b)' : 'none', background: 'var(--surface, #fff)', color: 'var(--fg1, #18181b)', cursor: 'pointer', textAlign: 'left', font: '500 13px var(--font-geist-sans), ui-sans-serif, system-ui' }}>
            <span aria-hidden style={{ display: 'flex' }}>
              <span style={{ width: 14, height: 14, borderRadius: 999, background: palette[p.theme.accent][500] }} />
              <span style={{ width: 14, height: 14, marginLeft: -5, borderRadius: 999, background: palette[p.theme.neutral][400], boxShadow: '0 0 0 1.5px var(--surface, #fff)' }} />
            </span>
            <span>{p.label}{notes ? <span style={{ display: 'block', fontSize: 12, fontWeight: 400, color: 'var(--fg2, #52525b)' }}>{p.note}</span> : null}</span>
          </button>
        );
      })}
    </div>
  );
}

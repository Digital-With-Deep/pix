'use client';
import * as React from 'react';
import { computeTheme, previewVars, sameTheme, DEFAULT_THEME, type ThemeChoice } from './theme-compute';

const KEY = 'pix-theme';
const EVENT = 'pix-theme-change';
// Where storage is blocked, the theme still holds until the page is closed.
let memory = '';

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function parse(raw: string): ThemeChoice | null {
  if (!raw) return null;
  try {
    return { ...DEFAULT_THEME, ...(JSON.parse(raw) as Partial<ThemeChoice>) };
  } catch {
    return null;
  }
}

/** Save the theme. This page, the home page, the blocks and any other open tab follow at once. */
export function saveTheme(choice: ThemeChoice) {
  // The default is no theme at all, so everything goes back to how PIX ships.
  memory = sameTheme(choice, DEFAULT_THEME) ? '' : JSON.stringify(choice);
  try {
    if (memory) localStorage.setItem(KEY, memory);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribeTheme(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function subscribeMode(cb: () => void): () => void {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  return () => obs.disconnect();
}

function isDark(): boolean {
  const el = document.documentElement;
  return el.classList.contains('dark') || el.getAttribute('data-theme') === 'dark';
}

/** The saved theme, or null for PIX as it ships. Follows changes made here, in a frame or in another tab. */
export function useThemeChoice(): ThemeChoice | null {
  const raw = React.useSyncExternalStore(subscribeTheme, read, () => '');
  return React.useMemo(() => parse(raw), [raw]);
}

/** CSS variables for a theme in the current light or dark mode, or null without one. */
export function useThemeVars(choice: ThemeChoice | null): Record<string, string> | null {
  const dark = React.useSyncExternalStore(subscribeMode, isDark, () => false);
  return React.useMemo(() => {
    if (!choice) return null;
    const vars = previewVars(computeTheme(choice), dark ? 'dark' : 'light');
    // Only what was changed: the default radius and font stay as the page has them.
    if (choice.radius === DEFAULT_THEME.radius) for (const k of Object.keys(vars)) if (k.startsWith('--radius-')) delete vars[k];
    if (choice.font === DEFAULT_THEME.font) delete vars['--font-sans'];
    return vars;
  }, [choice, dark]);
}

'use client';
import * as React from 'react';
import '@pix-ui/css/themes.css';
import { useThemeChoice, useThemeVars } from '../lib/use-pix-theme';
import { DEFAULT_THEME, radiusCss } from '../lib/theme-compute';

// Wraps a page and applies the saved theme (accent, neutral, radius, font) from
// the theme builder or the home page, for the current light or dark mode. With
// no saved theme it renders the page untouched, in the default PIX look.
export function ThemedShell({ children }: { children: React.ReactNode }) {
  const choice = useThemeChoice();
  const vars = useThemeVars(choice);
  const accent = choice?.accent;
  const neutral = choice?.neutral;

  // Dialogs, menus and toasts are drawn outside this wrapper, in <body>, so the
  // page gets the same colours the way an app would set them.
  React.useEffect(() => {
    if (!accent || !neutral) return;
    const root = document.documentElement;
    root.dataset.accent = accent;
    root.dataset.neutral = neutral;
    return () => { delete root.dataset.accent; delete root.dataset.neutral; };
  }, [accent, neutral]);

  // Always render the same wrapper (display: contents, so it adds no box and
  // can't disturb the app's layout) — only the variables come and go. Custom
  // properties still inherit to descendants through display: contents.
  return (
    <div className="pix-themed-shell" style={{ display: 'contents', ...(vars ?? {}) } as React.CSSProperties}>
      {choice && choice.radius !== DEFAULT_THEME.radius ? <style>{radiusCss('.pix-themed-shell')}</style> : null}
      {children}
    </div>
  );
}

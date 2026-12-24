// Maps a {accent, neutral, radius, font} choice to the CSS variables PIX
// components read. The colours come from the accent and neutral themes that
// @pix-ui/tokens ships (the same values as data-accent / data-neutral in
// @pix-ui/css/themes.css), so the designer previews exactly what an app gets.
// Each theme sets the semantic tokens (--fg*, --surface, --border, --accent…)
// and the raw scales components read directly (--emerald-*, --zinc-*, --stone-*),
// per mode. The meaning colours (--claim red, --truth emerald, --fault amber)
// are left untouched, so a theme never collapses the claim-vs-truth distinction.
import { themeVars, ACCENTS, NEUTRALS, type PixAccentTheme, type PixNeutralTheme } from '@pix-ui/tokens/themes';

export interface ThemeChoice {
  accent: string;
  neutral: string;
  radius: number; // base (radius-lg) in px
  font: string;
}

export const RADII = [
  { label: 'Square', px: 0 },
  { label: 'Small', px: 4 },
  { label: 'Default', px: 6 },
  { label: 'Medium', px: 8 },
  { label: 'Large', px: 10 },
  { label: 'Full', px: 16 },
];

export const FONTS = [
  { id: 'system', label: 'System', stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
  { id: 'inter', label: 'Inter', stack: '"Inter", ui-sans-serif, system-ui, sans-serif' },
  { id: 'serif', label: 'Serif', stack: 'Georgia, Cambria, "Times New Roman", Times, serif' },
];

/** PIX as it ships. A choice that matches it on radius or font leaves those as the components draw them. */
export const DEFAULT_THEME: ThemeChoice = { accent: 'emerald', neutral: 'zinc', radius: 6, font: FONTS[0].stack };

/** Ready-made picks, for the theme builder and the home page. */
export const THEME_PRESETS: { id: string; label: string; note: string; theme: ThemeChoice }[] = [
  { id: 'pix', label: 'PIX default', note: 'Emerald, zinc', theme: DEFAULT_THEME },
  { id: 'claude', label: 'Claude', note: 'Warm clay, stone, serif', theme: { accent: 'orange', neutral: 'stone', radius: 8, font: FONTS[2].stack } },
  { id: 'google', label: 'Google', note: 'Blue, slate, rounded', theme: { accent: 'blue', neutral: 'slate', radius: 8, font: FONTS[0].stack } },
  { id: 'violet', label: 'Violet', note: 'Violet, gray, round', theme: { accent: 'violet', neutral: 'gray', radius: 10, font: FONTS[0].stack } },
  { id: 'lagoon', label: 'Lagoon', note: 'Teal, mist', theme: { accent: 'teal', neutral: 'mist', radius: 6, font: FONTS[0].stack } },
  { id: 'grove', label: 'Grove', note: 'Green, olive, square', theme: { accent: 'green', neutral: 'olive', radius: 0, font: FONTS[0].stack } },
  { id: 'rose', label: 'Rose', note: 'Rose, mauve, round', theme: { accent: 'rose', neutral: 'mauve', radius: 16, font: FONTS[0].stack } },
  { id: 'dune', label: 'Dune', note: 'Amber, taupe, serif', theme: { accent: 'amber', neutral: 'taupe', radius: 4, font: FONTS[2].stack } },
];

export const sameTheme = (a: ThemeChoice, b: ThemeChoice) => a.accent === b.accent && a.neutral === b.neutral && a.radius === b.radius && a.font === b.font;

function radiusScale(base: number): Record<string, string> {
  const r = (n: number) => `${Math.max(0, Math.round(n))}px`;
  return {
    '--radius-sm': r(base / 3),
    '--radius-md': r((base * 2) / 3),
    '--radius-lg': r(base),
    '--radius-xl': r((base * 4) / 3),
    '--radius-2xl': r((base * 5) / 3),
  };
}

export interface ComputedTheme {
  common: Record<string, string>; // radius + font (mode-independent)
  light: Record<string, string>; // colours, light
  dark: Record<string, string>; // colours, dark (complete, not a diff)
}

const prefix = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [`--${k}`, v]));

export function computeTheme(c: ThemeChoice): ComputedTheme {
  // A theme saved before a family was renamed or removed falls back to the PIX default.
  const accent = (ACCENTS as string[]).includes(c.accent) ? (c.accent as PixAccentTheme) : 'emerald';
  const neutral = (NEUTRALS as string[]).includes(c.neutral) ? (c.neutral as PixNeutralTheme) : 'zinc';
  return {
    common: { ...radiusScale(c.radius), '--font-sans': c.font },
    light: prefix(themeVars(accent, neutral, 'light')),
    dark: prefix(themeVars(accent, neutral, 'dark')),
  };
}

/** Flat style object for the preview pane in a given mode. */
export function previewVars(t: ComputedTheme, mode: 'light' | 'dark'): Record<string, string> {
  return { ...t.common, ...(mode === 'light' ? t.light : t.dark) };
}

function block(sel: string, vars: Record<string, string>): string {
  return `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
}

export function toCss(t: ComputedTheme): string {
  const darkOnly = Object.fromEntries(Object.entries(t.dark).filter(([k, v]) => t.light[k] !== v));
  return block(':root', { ...t.common, ...t.light }) + '\n\n' + block('[data-theme="dark"], .dark', darkOnly) + '\n';
}

// Most PIX React components set a literal border-radius inline rather than
// reading the radius tokens, so a radius change wouldn't otherwise show. This
// scoped rule rounds every inline-radius rectangle (not the 999px circles —
// dots, avatars) to the chosen radius, so the preview and themed shells reflect
// it. The exported CSS still drives @pix-ui/css class-based components natively.
export function radiusCss(scope: string): string {
  // Underline-variant tabs (data-pix-tab) are excluded: rounding the tab
  // button curves the 2px underline indicator, which looks broken.
  return `${scope} [style*="border-radius"]:not([style*="999"]):not([data-pix-tab]), ${scope} button:not([data-pix-tab]), ${scope} input, ${scope} textarea, ${scope} select { border-radius: var(--radius-lg) !important; }`;
}

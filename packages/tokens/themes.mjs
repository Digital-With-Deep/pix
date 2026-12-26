// PIX colour themes — turns the Tailwind CSS palette (src/palette.json, OKLCH)
// into accent and neutral themes, light and dark. Zero dependencies.
//
//   accent  → the brand colour: --accent*, --focus-ring and the raw --emerald-* scale
//   neutral → the grays: surfaces, text, borders and the raw --zinc-* / --stone-* scales
//
// The meaning colours (--truth, --claim, --fault, --control …) are never touched,
// so a theme cannot make a model's claim and the verified answer look alike.
// Each step that carries text or a focus ring is picked by contrast, not by
// name, so every theme meets WCAG 2.1 (text 4.5:1, rings and field borders 3:1)
// on every surface of every neutral, in light and dark.

// ---------- OKLCH → sRGB hex (clipped per channel, as Tailwind does) ----------
const parseOklch = (s) => {
  const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)\s*\)$/.exec(s);
  if (!m) throw new Error(`unsupported OKLCH value ${s}`);
  return { l: m[2] ? +m[1] / 100 : +m[1], c: +m[3], h: m[4] === "none" ? 0 : +m[4] };
};
function oklchToLinear({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}
const encode = (v) => { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; };
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(encode(v) * 255).toString(16).padStart(2, "0")).join("");

/** Nearest sRGB hex for an OKLCH colour, clipped per channel, which matches the hex Tailwind's colour page copies. */
export function oklchToHex(value) {
  return toHex(oklchToLinear(typeof value === "string" ? parseOklch(value) : value));
}
/** A colour part way between two OKLCH values (t = 0 gives a, 1 gives b). */
const mixOklch = (a, b, t) => {
  const A = parseOklch(a), B = parseOklch(b);
  let dh = B.h - A.h; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  const h = (A.c < 0.002 ? B.h : B.c < 0.002 ? A.h : A.h + dh * t);
  return oklchToHex({ l: A.l + (B.l - A.l) * t, c: A.c + (B.c - A.c) * t, h: (h + 360) % 360 });
};

// ---------- contrast (WCAG 2.1) ----------
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex) => { const [r, g, b] = channels(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrastHex = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (hex, a, bg) => { const f = channels(hex), b = channels(bg); return "#" + f.map((c, i) => Math.round(c * a + b[i] * (1 - a)).toString(16).padStart(2, "0")).join(""); };
const rgbA = (hex, a) => `rgb(${channels(hex).join(" ")} / ${a})`;
// WCAG tools report two decimals, so compare at that precision (as scripts/contrast-test.mjs does).
const meets = (fg, bgs, min) => bgs.every((bg) => Math.floor(contrastHex(fg, bg) * 100) / 100 >= min);
const firstThat = (candidates, ok, what) => { const hit = candidates.find(ok); if (!hit) throw new Error(`no step meets contrast for ${what}`); return hit; };

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Builds every theme from the palette source. Returns hex values ready for CSS, JS and native outputs. */
export function buildThemes(src) {
  const hex = Object.fromEntries(Object.entries(src.families).map(([f, s]) => [f, Object.fromEntries(STEPS.map((k) => [k, oklchToHex(s[k])]))]));

  // ----- neutrals -----
  const neutral = {};
  for (const name of src.neutrals) {
    const N = hex[name], O = src.families[name];
    const flip = { 50: 900, 100: 800, 300: 700, 400: 600, 500: 500, 600: 400, 700: 300, 800: 200, 900: 100, 950: 50 };
    const stone = Object.fromEntries(STEPS.map((k) => [`stone-${k}`, N[k]]));
    const light = {
      ...stone, ...Object.fromEntries(STEPS.map((k) => [`zinc-${k}`, N[k]])),
      bg: "#ffffff", "bg-subtle": N[50], "bg-muted": N[100], surface: "#ffffff", "surface-alt": N[50],
      fg1: N[900], fg2: N[600], fg3: N[500], "fg-muted": N[400], "fg-inverse": "#ffffff",
      border: N[200], "border-strong": N[300], divider: N[100], "border-field-hover": N[600],
    };
    const dark = {
      ...stone, ...Object.fromEntries(STEPS.map((k) => [`zinc-${k}`, k === 200 ? mixOklch(O[800], O[700], 0.45) : N[flip[k]]])),
      bg: N[950], "bg-subtle": N[900], "bg-muted": N[800], surface: N[900], "surface-alt": N[800],
      fg1: N[100], fg2: mixOklch(O[400], O[300], 0.35), fg3: N[500], "fg-muted": N[600], "fg-inverse": N[900],
      border: N[800], "border-strong": N[700], divider: N[800], "border-field-hover": N[400],
    };
    // Field borders: the lightest mix of 400→500 (light) and the darkest of 500→400 (dark) that reaches 3:1 on every surface.
    const surf = (m) => [m.bg, m["bg-subtle"], m["bg-muted"], m.surface, m["surface-alt"]];
    const ts = Array.from({ length: 21 }, (_, i) => i / 20);
    light["border-field"] = firstThat(ts.map((t) => mixOklch(O[400], O[600], t * 0.999)), (c) => meets(c, surf(light), 3) && c !== light["border-field-hover"], `${name} light field border`);
    dark["border-field"] = firstThat(ts.map((t) => mixOklch(O[500], O[300], t * 0.999)), (c) => meets(c, surf(dark), 3) && c !== dark["border-field-hover"], `${name} dark field border`);
    // Tertiary text: the quietest mix that still reads at 4.5:1 on every surface.
    light.fg3 = firstThat(ts.map((t) => mixOklch(O[500], O[600], t * 0.999)), (c) => meets(c, surf(light), 4.5) && c !== light.fg2, `${name} light tertiary text`);
    dark.fg3 = firstThat(ts.map((t) => mixOklch(O[500], O[400], t * 0.999)), (c) => meets(c, surf(dark), 4.5) && c !== dark.fg2, `${name} dark tertiary text`);
    // Quiet ink for icons and separators, never for words: 3:1, like a field border.
    light["fg-muted"] = light["border-field"];
    dark["fg-muted"] = dark["border-field"];
    neutral[name] = { light, dark };
  }

  // Every surface any neutral can put under an accent, so an accent works with all of them.
  const surfaces = (mode) => src.neutrals.flatMap((n) => { const m = neutral[n][mode]; return [m.bg, m["bg-subtle"], m["bg-muted"], m.surface, m["surface-alt"]]; });
  const lightSurfaces = surfaces("light"), darkSurfaces = surfaces("dark");

  // ----- accents -----
  const accent = {};
  for (const name of src.accents) {
    const A = hex[name];
    // Text and focus ring: the lightest step from 700 down (light), the darkest from 400 up (dark) that passes.
    const lightBg = A[50], darkBgs = darkSurfaces.map((s) => over(A[500], 0.1, s));
    const fgL = firstThat([700, 800, 900, 950], (k) => meets(A[k], [...lightSurfaces, lightBg], 4.5), `${name} light accent text`);
    const fgD = firstThat([400, 300, 200, 100], (k) => meets(A[k], [...darkSurfaces, ...darkBgs], 4.5), `${name} dark accent text`);
    const ringL = firstThat([700, 800, 900], (k) => meets(A[k], lightSurfaces, 3), `${name} light focus ring`);
    const ringD = firstThat([400, 300, 200], (k) => meets(A[k], darkSurfaces, 3), `${name} dark focus ring`);
    const solidL = firstThat([600, 700, 800], (k) => meets("#ffffff", [A[k], A[k + 100]], 4.5), `${name} light solid accent`);
    const solidInk = firstThat([A[950], "#18181b", "#09090b"], (c) => meets(c, [A[400], A[300]], 4.5), `${name} dark ink on solid accent`);
    const raw = (k) => `emerald-${k}`;
    const light = {
      ...Object.fromEntries([50, 100, 200, 300, 400, 500, 600].map((k) => [raw(k), A[k]])),
      [raw(700)]: A[fgL], [raw(800)]: A[Math.min(950, fgL + 100)], [raw(900)]: A[Math.min(950, fgL + 200)],
      accent: A[500], "accent-hover": A[600], "accent-bg": A[50], "accent-fg": A[fgL], "focus-ring": A[ringL],
      // A fill that carries words: accent-solid under on-accent, 4.5:1 at rest and on hover.
      "accent-solid": A[solidL], "accent-solid-hover": A[solidL + 100], "on-accent": "#ffffff",
    };
    const dark = {
      [raw(50)]: rgbA(A[500], 0.12), [raw(100)]: rgbA(A[500], 0.2), [raw(200)]: rgbA(A[500], 0.32),
      ...Object.fromEntries([300, 400, 500, 600].map((k) => [raw(k), A[k]])),
      [raw(700)]: A[fgD], [raw(800)]: A[Math.max(50, fgD - 100)], [raw(900)]: A[Math.max(50, fgD - 200)],
      accent: A[400], "accent-hover": A[300], "accent-bg": rgbA(A[500], 0.1), "accent-fg": A[fgD], "focus-ring": A[ringD],
      "accent-solid": A[400], "accent-solid-hover": A[300], "on-accent": solidInk,
    };
    accent[name] = { light, dark };
  }

  const palette = Object.fromEntries(Object.entries(src.families).map(([f, s]) => [f, Object.fromEntries(STEPS.map((k) => [k, { oklch: s[k], hex: hex[f][k] }]))]));
  return { palette, accent, neutral, accents: src.accents, neutrals: src.neutrals };
}

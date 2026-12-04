// The Tailwind CSS colour palette (v4, MIT), as shipped by @pix-ui/tokens/themes —
// the source the theme designer and the colour themes page pick from.
// One source: the docs read the same values the packages publish.
import { palette as source, ACCENTS as accents, NEUTRALS as neutrals } from '@pix-ui/tokens/themes';

export type Shade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;
export type Scale = Record<Shade, string>;

const SHADES: Shade[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Nearest sRGB hex for every family and shade. */
export const palette: Record<string, Scale> = Object.fromEntries(
  Object.entries(source).map(([name, steps]) => [name, Object.fromEntries(SHADES.map((s) => [s, steps[s].hex])) as Scale]),
);

/** OKLCH values, exactly as Tailwind publishes them. */
export const oklch: Record<string, Scale> = Object.fromEntries(
  Object.entries(source).map(([name, steps]) => [name, Object.fromEntries(SHADES.map((s) => [s, steps[s].oklch])) as Scale]),
);

// The grays drive text, surfaces and borders.
export const NEUTRALS = neutrals;
// Everything else is offered as an accent.
export const ACCENTS = accents;
export { SHADES };

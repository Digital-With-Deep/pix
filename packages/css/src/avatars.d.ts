export type AvatarGroupId = "people" | "animals" | "things" | "marks";

export interface AvatarPreset {
  /** What to store, such as `"fox"`. */
  id: string;
  /** What the picture shows, such as "Hot-air balloon". Use it as the accessible name. */
  name: string;
  group: AvatarGroupId;
  /** The color set it comes in: a key of `AVATAR_COLORS`. */
  color: string;
  /** Skin tone it comes in, 1 (lightest) to 6 (darkest). People only. */
  tone?: number;
  /** Extra words that search looks through. */
  tags: string;
}

/** All 80 presets, in group order. */
export declare const AVATARS: AvatarPreset[];
/** The groups, and whether a preset in them can change color or skin tone. */
export declare const AVATAR_GROUPS: { id: AvatarGroupId; label: string; color: boolean; tone: boolean }[];
/** Color sets by name. `b` is the background, `d` a deep, `l` a light and `p` a bright second color. */
export declare const AVATAR_COLORS: Record<string, { label: string; b: string; d: string; l: string; p: string }>;
/** Six skin tones, light to dark, as fill and shade. */
export declare const AVATAR_TONES: [fill: string, shade: string][];

/** Presets that match every word typed, best first. An empty query returns them all. */
export declare function findAvatars(query?: string, options?: { groups?: AvatarGroupId[] }): AvatarPreset[];
/** Reads a stored value. `null` when it is not a preset, for example an uploaded picture's address. */
export declare function parseAvatar(value: string | null | undefined): { preset: AvatarPreset; color: string; tone?: number } | null;
/** Writes the string to store: `avatarValue("orbit", { color: "teal" })` is `"orbit:teal"`. A color is a key of `AVATAR_COLORS` or a 6-digit hex. */
export declare function avatarValue(id: string, options?: { color?: string; tone?: number }): string;
/** The preset as SVG markup, or `""` when the value is not a preset. */
export declare function avatarSvg(value: string, options?: { shape?: "square" | "circle"; size?: number }): string;
/** What to put in an image's `src`: a data URI for a preset, the address itself for an own picture, `undefined` for anything else. */
export declare function avatarSrc(value: string | null | undefined, options?: { shape?: "square" | "circle"; size?: number }): string | undefined;

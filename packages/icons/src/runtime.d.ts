import type * as React from "react";

/** How an icon moves. Every animation is opt-in, subtle, and off under reduced motion. */
export type IconAnimation =
  /** Turns continuously. For loaders and refresh. Under reduced motion it fades slowly instead. */
  | "spin"
  /** Fades out and back. For something waiting or live. */
  | "pulse"
  /** A soft heartbeat. For something that wants attention. */
  | "beat"
  /** Hops up and settles. */
  | "bounce"
  /** Swings from the top, like a bell. */
  | "wiggle"
  /** Slides a little toward its direction and back. For arrows and chevrons. */
  | "nudge"
  /** Scales in with a small overshoot. For a check or a status that just arrived. */
  | "pop"
  /** Each stroke traces itself in turn. */
  | "draw"
  /**
   * The icon's own motion, acting out what it means: a bell rings, a trash can lifts its lid, a
   * lock opens, a chart's bars grow. Icons without one bounce instead. Plays on hover by default.
   */
  | "intent";

/**
 * When the animation plays. `loop` repeats, `once` plays when the icon mounts (change its `key`
 * to play it again), `hover` plays when the pointer is on the icon or on the link, button, tab or
 * menu item around it, and when that control gets keyboard focus.
 */
export type IconTrigger = "loop" | "once" | "hover";

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "ref" | "title"> {
  /** Width and height, in pixels or any CSS length such as `"1em"`. @default 20 */
  size?: number | string;
  /** Stroke width on the 24 by 24 grid. @default 1.75 */
  strokeWidth?: number | string;
  /** Stroke color. Inherits the text color. @default "currentColor" */
  color?: string;
  /** Accessible name. Without it the icon is decorative and hidden from assistive technology. */
  title?: string;
  /** Opt-in animation. The stylesheet is added to the page the first time one renders. */
  animation?: IconAnimation;
  /** When the animation plays. Defaults to `loop` for spin, pulse and beat, `hover` for bounce, wiggle, nudge and intent, and `once` for pop and draw. */
  trigger?: IconTrigger;
  /** Length of one cycle, in milliseconds or a CSS time such as `"1.2s"`. Each animation has its own default. */
  duration?: number | string;
  /** Render a placeholder in the icon's footprint while what it stands for loads. @default false */
  loading?: boolean;
}

/** A PIX icon component. */
export type PixIcon = React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>;

/** One SVG element of an icon: its tag and attributes, on a 24 by 24 grid. */
export type IconNode = [tag: "path" | "circle" | "rect" | "line" | "ellipse" | "polyline" | "polygon", attributes: Record<string, string | number>];

/**
 * Make an icon component from SVG nodes drawn on a 24 by 24 grid, the way every PIX icon is made.
 * `intent` is optional CSS for the icon's own animation, played by `animation="intent"`.
 */
export declare function createIcon(name: string, nodes: IconNode[], displayName?: string, intent?: string): PixIcon;

/** Add the animation stylesheet to the page once. Icons do this themselves; no-op on the server. */
export declare function ensureIconStyles(): void;

/** Every animation, mapped to the trigger it uses by default. */
export declare const ICON_ANIMATIONS: Readonly<Record<IconAnimation, IconTrigger>>;

import type React from "react";

export interface CarouselProps {
  /** Render a skeleton in the row's footprint (see Skeleton). */
  loading?: boolean;
  /** One slide per child. */
  children?: React.ReactNode;
  /** Accessible name. @default "Slides" */
  label?: string;
  /** Slides in view at once. A fraction such as 1.2 lets the next one show. @default 1 */
  perView?: number;
  /** Space between slides in px. @default 16 */
  gap?: number;
  /** Controlled. */
  index?: number;
  /** @default 0 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Where the dots and arrows sit. @default "bottom" */
  controls?: "top" | "bottom" | "none";
  /** Names a slide for screen readers. @default "1 of 3" */
  itemLabel?: (index: number, count: number) => string;
  style?: React.CSSProperties;
}

/** A row of slides that scrolls and snaps, for a few versions or screens to look through. It never moves on its own. */
export declare function Carousel(props: CarouselProps): React.JSX.Element;

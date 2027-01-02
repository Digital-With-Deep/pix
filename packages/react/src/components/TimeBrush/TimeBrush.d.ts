import type React from "react";

export interface TimeBrushItem {
  /** Short text under the strip: "Jan", "12". Labels thin out when there is little room. */
  label?: string;
  /** Full name for the tooltip and screen readers: "January 2027". @default the label */
  name?: string;
  /** How much happened. Draws a bar. */
  value?: number;
}

export interface TimeBrushProps {
  /** Render a skeleton in the strip's footprint (see Skeleton). */
  loading?: boolean;
  /** Days, weeks or months, oldest first. */
  data: TimeBrushItem[];
  /** First and last chosen index, both included. Controlled. */
  value?: [number, number];
  /** @default everything */
  defaultValue?: [number, number];
  onChange?: (range: [number, number]) => void;
  /** Height of the strip in px, without its labels. @default 56 */
  height?: number;
  /** Turns a value into text for the tooltip. */
  formatValue?: (value: number) => string;
  /** Accessible name. @default "Period" */
  label?: string;
  style?: React.CSSProperties;
}
/** Pick a period by dragging over a strip of days, weeks or months. The bars show where the activity is. */
export declare function TimeBrush(props: TimeBrushProps): React.JSX.Element;

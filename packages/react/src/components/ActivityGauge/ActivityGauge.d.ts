import type React from "react";

export interface ActivityGaugeItem {
  label: string;
  value: number;
  /** The target, which closes the ring. @default 100 */
  max?: number;
  /** CSS colour. @default the chart palette, in order */
  color?: string;
  /** Turns this ring's numbers into text. */
  format?: (value: number) => string;
}

export interface ActivityGaugeProps {
  /** Render a skeleton in the gauge's footprint (see Skeleton). */
  loading?: boolean;
  /** One to four measures, the outer ring first. */
  items: ActivityGaugeItem[];
  /** Diameter in px. @default 176 */
  size?: number;
  /** Headline in the middle. */
  center?: React.ReactNode;
  centerLabel?: React.ReactNode;
  /** Accessible name. @default "Activity" */
  label?: string;
  formatValue?: (value: number) => string;
  /** Show the list beside the rings. It stays available to screen readers either way. @default true */
  showList?: boolean;
  style?: React.CSSProperties;
}

/** Up to four measures, each against its own target, as rings around one headline number. */
export declare function ActivityGauge(props: ActivityGaugeProps): React.JSX.Element;

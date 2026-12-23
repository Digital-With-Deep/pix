import type React from "react";

export interface GradientValue {
  /** Direction in degrees. */
  angle: number;
  /** Two or more colours, with their place from 0 to 100. */
  stops: { color: string; at: number }[];
}

export interface GradientPickerProps {
  /** Render a skeleton in the picker's footprint (see Skeleton). */
  loading?: boolean;
  /** Controlled. */
  value?: GradientValue;
  defaultValue?: GradientValue;
  /** Gets the gradient and the CSS for it. */
  onChange?: (value: GradientValue, css: string) => void;
  /** Ready-made gradients. */
  presets?: { label: string; value: GradientValue }[];
  label?: React.ReactNode;
  /** @default 5 */
  maxStops?: number;
  style?: React.CSSProperties;
}

/** Build a straight gradient from two to five colours, for an agent's avatar or a card cover. */
export declare function GradientPicker(props: GradientPickerProps): React.JSX.Element;

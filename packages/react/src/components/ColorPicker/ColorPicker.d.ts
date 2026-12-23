import type React from "react";

export interface ColorPickerProps {
  /** Render a skeleton in the picker's footprint (see Skeleton). */
  loading?: boolean;
  /** Hex colour. Controlled. */
  value?: string;
  /** @default "#3b82f6" */
  defaultValue?: string;
  /** Gets a six-digit hex colour, as the person drags or types. */
  onChange?: (hex: string) => void;
  /** Ready-made choices, as hex or with a name. */
  swatches?: (string | { value: string; label: string })[];
  label?: React.ReactNode;
  /** The colour of the text that will sit on this one. Shows the contrast and what it means. */
  contrastWith?: string;
  /** Show the drag area and the hue slider. @default true */
  showArea?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Pick a colour from swatches, by dragging, or by hex, with an optional contrast check. */
export declare function ColorPicker(props: ColorPickerProps): React.JSX.Element;

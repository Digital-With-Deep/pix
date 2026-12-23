import type React from "react";

export type DateRange = [string, string];
export interface DatePickerPreset {
  label: string;
  /** Returns the first and last day, given today. */
  range: (today: string) => DateRange;
}

export interface DatePickerProps {
  /** Render a skeleton in the field's footprint (see Skeleton). */
  loading?: boolean;
  /** One day, or a first and last day. @default "single" */
  mode?: "single" | "range";
  /** "YYYY-MM-DD", or a pair of them in range mode. Controlled. */
  value?: string | DateRange | null;
  defaultValue?: string | DateRange | null;
  /** Gets a day, or a pair in range mode. `null` when a range is cleared. */
  onChange?: (value: any) => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** @default "Choose a date" */
  placeholder?: string;
  /** Quick choices beside the month. `null` hides them. @default five common ranges, in range mode */
  presets?: DatePickerPreset[] | null;
  /** First day that can be chosen. */
  min?: string;
  /** Last day that can be chosen. */
  max?: string;
  /** Overrides today, for a fixed demo or another time zone. */
  today?: string;
  /** 0 for Sunday, 1 for Monday. @default 0 */
  weekStart?: 0 | 1 | 6;
  /** @default "en-US" */
  locale?: string;
  /** Edge of the field the panel lines up with. @default "start" */
  align?: "start" | "end";
  disabled?: boolean;
  /** Show the month on the page instead of in a panel. @default false */
  inline?: boolean;
  id?: string;
  style?: React.CSSProperties;
}

/** Pick one day, or a range with ready-made choices such as Last 30 days. */
export declare function DatePicker(props: DatePickerProps): React.JSX.Element;
/** Ready-made ranges ending today: today, 7, 30 and 90 days, and this month. */
export declare const DATE_RANGE_PRESETS: DatePickerPreset[];

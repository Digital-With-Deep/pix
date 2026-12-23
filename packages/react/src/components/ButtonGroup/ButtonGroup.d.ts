import type React from "react";

export interface ButtonGroupItem {
  /** Reported to `onChange`. @default the label */
  value?: string;
  /** Text of the button, and its accessible name when `iconOnly`. */
  label: string;
  /** Leading icon node. Decorative. */
  icon?: React.ReactNode;
  /** SVG path data on a 24px grid, instead of `icon`. */
  iconPath?: string;
  /** Show only the icon; the label becomes the name and tooltip. */
  iconOnly?: boolean;
  /** CSS colour of a small leading dot. */
  dot?: string;
  disabled?: boolean;
  /** Fired when this button is pressed. */
  onSelect?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface ButtonGroupProps {
  /** Render a skeleton in the group's footprint (see Skeleton). */
  loading?: boolean;
  items: ButtonGroupItem[];
  /** The pressed value, or values with `multiple`. Controlled. Setting it makes the group a toggle. */
  value?: string | string[] | null;
  /** Initially pressed value when uncontrolled. */
  defaultValue?: string | string[] | null;
  onChange?: (value: any) => void;
  /** Let several buttons stay pressed. @default false */
  multiple?: boolean;
  /** Accessible name of the group. */
  label?: string;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Stretch to the container, each button taking an equal share. @default false */
  fullWidth?: boolean;
  style?: React.CSSProperties;
}

/** Related buttons joined into one control. With `value` or `defaultValue` it is a toggle, and one choice stays pressed. */
export declare function ButtonGroup(props: ButtonGroupProps): React.JSX.Element;

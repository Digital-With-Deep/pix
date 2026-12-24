import type React from "react";
type NativeButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "style" | "children" | "aria-label" | "onCopy">;

export interface IconButtonProps extends NativeButtonProps {
  /** Render a skeleton in the button's footprint (see Skeleton). */
  loading?: boolean;
  /** Accessible name, also shown as the tooltip. */
  label: string;
  /** SVG path data on a 24px grid. */
  iconPath?: string;
  /** An icon node, such as one from @pix-ui/icons, instead of `iconPath`. */
  children?: React.ReactNode;
  /** @default "ghost" */
  variant?: "ghost" | "outline" | "solid" | "danger";
  /** 24, 30, 36 or 42px square. @default "md" */
  size?: "xs" | "sm" | "md" | "lg";
  /** `false` hides the tooltip; a node replaces the label in it. @default true */
  tooltip?: boolean | React.ReactNode;
  /** @default "top" */
  tooltipPlacement?: "top" | "bottom" | "left" | "right";
  /** Sets `aria-pressed`, for an on and off button. */
  pressed?: boolean;
  /** Spinner in place of the icon, and not clickable. */
  busy?: boolean;
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
}
/** A square button with only an icon. */
export declare const IconButton: React.ForwardRefExoticComponent<IconButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface CopyButtonProps extends Omit<IconButtonProps, "label" | "iconPath" | "children" | "onClick"> {
  /** Render a skeleton in the button's footprint (see Skeleton). */
  loading?: boolean;
  /** What goes on the clipboard. A function is read at the press. */
  text: string | (() => string);
  /** @default "Copy" */
  label?: string;
  /** @default "Copied" */
  copiedLabel?: string;
  /** @default "Copy failed" */
  failedLabel?: string;
  onCopy?: (text: string) => void;
}
/** Copies `text` and confirms with a check for two seconds. */
export declare function CopyButton(props: CopyButtonProps): React.JSX.Element;

export interface CloseButtonProps extends Omit<IconButtonProps, "label" | "iconPath"> {
  /** Render a skeleton in the button's footprint (see Skeleton). */
  loading?: boolean;
  /** @default "Close" */
  label?: string;
}
/** The dismiss button for panels, banners and dialogs. */
export declare function CloseButton(props: CloseButtonProps): React.JSX.Element;

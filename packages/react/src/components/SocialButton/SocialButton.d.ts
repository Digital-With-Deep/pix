import type React from "react";
type NativeProps = Omit<React.HTMLAttributes<HTMLElement>, "style" | "children" | "onClick">;

export interface SocialButtonProps extends NativeProps {
  /** Render a skeleton in the button's footprint (see Skeleton). */
  loading?: boolean;
  /** The service's name, such as "Google" or "GitHub". */
  provider: string;
  /** The provider's own mark, from its brand page, at 18px. Decorative. @default the provider's initial on a tile */
  icon?: React.ReactNode;
  /** Picks the wording. @default "continue" */
  action?: "continue" | "sign-in" | "sign-up" | "connect";
  /** Replaces the wording. */
  label?: string;
  /** Only the mark, with the wording as its name and tooltip. @default false */
  iconOnly?: boolean;
  /** @default false */
  fullWidth?: boolean;
  /** 34, 40 or 46px high. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Renders a link to the provider's sign-in instead of a button. */
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Spinner while the provider's window is open. */
  busy?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Sign in, sign up or connect through another service, with that service's own mark. */
export declare function SocialButton(props: SocialButtonProps): React.JSX.Element;

import type React from "react";

export interface QRCodeProps {
  /** Render a skeleton in the code's footprint (see Skeleton). */
  loading?: boolean;
  /** The text or link to encode, up to about 600 characters. */
  value: string;
  /** Side in px. Keep it at 120 or more for a phone at arm's length. @default 160 */
  size?: number;
  /** Error correction, weakest to strongest. @default "M", or "H" with a `logo` */
  level?: "L" | "M" | "Q" | "H";
  /** What the code opens, for screen readers. @default "QR code" */
  label?: string;
  /** A small mark in the middle. Decorative. */
  logo?: React.ReactNode;
  /** Share of the side the logo takes. Keep it at 0.25 or less. @default 0.22 */
  logoSize?: number;
  style?: React.CSSProperties;
}

/** A QR code drawn as SVG and encoded on the device, for passkeys, authenticator setup and moving a session to a phone. */
export declare function QRCode(props: QRCodeProps): React.JSX.Element;

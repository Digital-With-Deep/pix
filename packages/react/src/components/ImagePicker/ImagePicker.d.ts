import type React from "react";

export interface ImagePickerImage {
  id: string;
  /** What the picture shows. The choice's accessible name. */
  alt: string;
  src?: string;
  /** A drawn picture instead of `src`. */
  node?: React.ReactNode;
  /** CSS background, for gradients. */
  background?: string;
}

export interface ImagePickerProps {
  /** Render a skeleton in the grid's footprint (see Skeleton). */
  loading?: boolean;
  images: ImagePickerImage[];
  /** Id of the chosen picture. Controlled. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (id: string, image: ImagePickerImage) => void;
  /** Adds an upload tile. */
  onUpload?: (file: File) => void;
  /** Adds a tile that asks a model for new pictures. */
  onGenerate?: () => void;
  /** New pictures are being made. */
  generating?: boolean;
  /** @default "Make new ones" */
  generateLabel?: string;
  /** @default "Upload" */
  uploadLabel?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Smallest tile in px. @default 84 */
  tile?: number;
  /** CSS aspect ratio of a tile. @default "1" */
  aspect?: string;
  /** @default "square" */
  shape?: "square" | "circle";
  /** Native radio name; generated when omitted. */
  name?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Choose one picture from a grid, upload one, or ask for new ones to be made. */
export declare function ImagePicker(props: ImagePickerProps): React.JSX.Element;

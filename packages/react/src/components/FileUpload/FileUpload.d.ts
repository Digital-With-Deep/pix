import type React from "react";

export interface UploadFile {
  id?: string;
  name: string;
  /** Bytes, or text as shown. */
  size?: number | string;
  /** Uploading, being read and indexed, ready to use, or failed. @default "ready" */
  status?: "uploading" | "reading" | "ready" | "failed";
  /** Replaces the word for the status, such as "Too many pages". */
  statusText?: string;
  /** 0 to 100. Leave it out when it isn't known. */
  progress?: number;
  /** Short text after the status, such as "48 pages". */
  detail?: React.ReactNode;
}

export interface FileUploadProps {
  /** Render a skeleton in the drop zone's footprint (see Skeleton). */
  loading?: boolean;
  /** Files to list under the drop zone, with their state. */
  files?: UploadFile[];
  /** Gets the files that passed `accept` and `maxSize`. Start the upload here. */
  onAdd?: (files: File[]) => void;
  /** Adds a remove button to each file. */
  onRemove?: (file: UploadFile) => void;
  /** Adds Try again to failed files. */
  onRetry?: (file: UploadFile) => void;
  /** Types to take, as on a file input, such as ".pdf,.docx,image/*". Checked on drop too. */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  /** @default true */
  multiple?: boolean;
  label?: React.ReactNode;
  /** @default "Drop files here" */
  title?: string;
  /** Types and size limit, in words. */
  hint?: React.ReactNode;
  /** @default "Choose files" */
  buttonLabel?: string;
  /** One low row instead of a tall box. @default false */
  compact?: boolean;
  disabled?: boolean;
  id?: string;
  style?: React.CSSProperties;
}

/** Drop files or choose them, then follow each one from upload, through reading, to ready. */
export declare function FileUpload(props: FileUploadProps): React.JSX.Element;

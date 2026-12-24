import type React from "react";

export interface TagsInputProps {
  /** Render a skeleton in the field's footprint (see Skeleton). */
  loading?: boolean;
  /** The values. Controlled. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field invalid. */
  error?: React.ReactNode;
  /** Shown while the list is empty. @default "Add and press Enter" */
  placeholder?: string;
  /** Most values allowed. Shows a count. */
  max?: number;
  /** Return a message to refuse a value, or nothing to accept it. */
  validate?: (value: string) => string | null | undefined;
  /** Values offered under the field, added with a press. */
  suggestions?: string[];
  /** Monospace, for tool names, IDs and patterns. @default false */
  mono?: boolean;
  /** Characters that end a value, beside Enter. Pasted text is split on them too. @default [","] */
  separators?: string[];
  disabled?: boolean;
  required?: boolean;
  id?: string;
  style?: React.CSSProperties;
}

/** A field that holds a list of short values, such as allowed tools, labels or email addresses. */
export declare function TagsInput(props: TagsInputProps): React.JSX.Element;

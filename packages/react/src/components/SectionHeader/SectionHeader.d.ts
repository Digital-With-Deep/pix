import type React from "react";

export interface SectionHeaderProps {
  /** Render a skeleton in the heading's footprint (see Skeleton). */
  loading?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** A Badge beside the title, such as a count. */
  badge?: React.ReactNode;
  /** A FeaturedIcon or Avatar before the title. */
  leading?: React.ReactNode;
  /** Buttons at the end. They wrap under the title on a narrow screen. */
  actions?: React.ReactNode;
  /** Tabs or filters under the title. */
  children?: React.ReactNode;
  /** @default 2 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Rule under it. @default true */
  divider?: boolean;
  /** Id of the heading, to label its section with `aria-labelledby`. */
  id?: string;
  style?: React.CSSProperties;
}

/** The heading of one part of a page: title, description, badge, actions, and tabs or filters below. */
export declare function SectionHeader(props: SectionHeaderProps): React.JSX.Element;

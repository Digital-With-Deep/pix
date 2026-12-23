import type React from "react";

export interface ActivityFeedItem {
  id?: string;
  /** Who did it: a person or an agent. */
  actor: string;
  /** Marks the actor as an agent, with a square mark and the word Agent. */
  agent?: boolean;
  /** Photo URL. Falls back to initials, or the agent mark. */
  avatar?: string;
  initials?: string;
  /** Icon node instead of the avatar, for something the system did. */
  icon?: React.ReactNode;
  /** What they did, in lower case, such as "drafted a reply to". */
  action?: React.ReactNode;
  /** What they did it to. */
  target?: React.ReactNode;
  /** Makes the target a link. */
  href?: string;
  /** Time as shown, such as "4 min ago". */
  time?: string;
  /** Machine-readable time. */
  dateTime?: string;
  /** Small status dot on the avatar. */
  tone?: "neutral" | "truth" | "claim" | "fault" | "info";
  /** A comment or an excerpt, in a box. */
  quote?: React.ReactNode;
  file?: { name: string; size?: string };
  /** Anything else under the line, such as badges. */
  children?: React.ReactNode;
  /** Buttons under it, such as Review. */
  actions?: React.ReactNode;
  /** Heading for a run of items, such as "Today". */
  group?: string;
}

export interface ActivityFeedProps {
  /** Render a skeleton in the feed's footprint (see Skeleton). */
  loading?: boolean;
  /** Newest first. */
  items: ActivityFeedItem[];
  /** Accessible name. @default "Activity" */
  label?: string;
  /** Draw the line between avatars. @default true */
  connected?: boolean;
  emptyMessage?: React.ReactNode;
  /** Makes targets without an `href` buttons. */
  onSelect?: (item: ActivityFeedItem) => void;
  style?: React.CSSProperties;
}

/** What people and agents did, newest first, with files, quotes and replies in place. */
export declare function ActivityFeed(props: ActivityFeedProps): React.JSX.Element;

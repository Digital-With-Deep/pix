import type React from "react";
import type { AvatarProps } from "../Avatar/Avatar";

export interface Workspace {
  /** Stable id, reported to `onChange` and matched against `value`. */
  id: string;
  /** The workspace's name. Truncates with an ellipsis. */
  name: string;
  /** One line under the name, such as the plan or the number of members. */
  description?: React.ReactNode;
  /** Logo image URL. Falls back to `initials`, then initials taken from the name. */
  logo?: string;
  /** Up to two letters for the tile when there is no logo. */
  initials?: string;
  /** Tile colour when there is no logo. @default "solid" */
  tone?: AvatarProps["tone"];
  /** Short text at the end of the row, such as an unread count. */
  badge?: React.ReactNode;
  /** Dimmed and can't be chosen. */
  disabled?: boolean;
}

export interface WorkspaceSwitcherAction {
  id?: string;
  label: string;
  /** Leading icon node. Decorative. */
  icon?: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface WorkspaceSwitcherProps {
  /** Render a skeleton in the trigger's footprint (see Skeleton). */
  loading?: boolean;
  /** The workspaces this person belongs to. */
  workspaces: Workspace[];
  /** Id of the current workspace. Controlled. */
  value?: string;
  /** Initially current workspace when uncontrolled. @default the first */
  defaultValue?: string;
  /** Fired when another workspace is chosen. */
  onChange?: (id: string, workspace: Workspace) => void;
  /** Adds a "Create workspace" action at the bottom of the menu. */
  onCreate?: () => void;
  /** @default "Create workspace" */
  createLabel?: string;
  /** More actions under the list, such as workspace settings or inviting people. */
  actions?: WorkspaceSwitcherAction[];
  /** Accessible name of the trigger, read with the current workspace. @default "Workspace" */
  label?: string;
  /** Heading above the list; also its accessible name. Pass `null` to hide it. @default "Workspaces" */
  heading?: React.ReactNode;
  /** A logo-only trigger for a NavRail; the menu opens to its right. @default false */
  compact?: boolean;
  /** Whether the menu is open. Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Edge of the trigger the menu lines up with, when it opens below. @default "start" */
  align?: "start" | "end";
  /** Menu width in px. @default 280 */
  menuWidth?: number;
  /** Trigger width when not compact. @default fills its container */
  width?: number | string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/**
 * Switch between the workspaces, teams or organizations a person belongs to. The trigger
 * shows the current workspace's logo, name and a line under it; the menu lists every
 * workspace with a check on the current one, then actions such as creating a workspace.
 * It follows the listbox pattern: arrow keys, Home and End move, Enter chooses, Escape closes.
 */
export declare function WorkspaceSwitcher(props: WorkspaceSwitcherProps): React.JSX.Element;

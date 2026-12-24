import type React from "react";

export interface VideoChapter { /** Start in seconds. */ at: number; label: string; description?: string }
export interface VideoCaptions { /** WebVTT file. */ src: string; /** Language code, such as "en". */ lang?: string; label?: string }

export interface VideoPlayerProps {
  /** Render a skeleton in the player's footprint (see Skeleton). */
  loading?: boolean;
  src?: string;
  /** Several formats, instead of `src`. */
  sources?: { src: string; type?: string }[];
  /** Image shown before play. */
  poster?: string;
  /** Names the video for screen readers. */
  title?: string;
  /** Caption tracks. The first is the one CC turns on. */
  captions?: VideoCaptions[];
  /** Moments to jump to, listed under the video. */
  chapters?: VideoChapter[];
  /** CSS aspect ratio. @default "16 / 9" */
  aspect?: string;
  /** @default "none" */
  preload?: "none" | "metadata" | "auto";
  /** Length in seconds, shown before the file has loaded. */
  duration?: number;
  onTimeUpdate?: (seconds: number) => void;
  style?: React.CSSProperties;
}

/** A video with its own controls, captions and a chapter list, for walkthroughs and recorded agent runs. */
export declare function VideoPlayer(props: VideoPlayerProps): React.JSX.Element;

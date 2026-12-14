export const EXTENSION_ID = "com.owlbear.media-stage";
export const MODAL_ID = `${EXTENSION_ID}/stage-modal`;
export const MINI_POPOVER_ID = `${EXTENSION_ID}/mini-monitor`;
export const CHANNEL_SHOW = `${EXTENSION_ID}/show`;
export const CHANNEL_STOP = `${EXTENSION_ID}/stop`;

export type MediaMode = "art" | "video" | "screamer";
export type BuiltinSfx = "none" | "bite" | "screech" | "heartbeat" | "gong";

export interface MediaPayload {
  mode: MediaMode;
  title: string;
  mediaUrl: string;
  audioUrl: string;
  sfx: BuiltinSfx;
  durationSec: number; // 0 = manual close
  volume: number; // 0..100
  loop?: boolean;
  targets: "ALL" | string[]; // player IDs
  allowPlayerClose: boolean;
}

export interface MediaPreset {
  id: string;
  name: string;
  mode: MediaMode;
  title: string;
  mediaUrl: string;
  audioUrl: string;
  sfx: BuiltinSfx;
  durationSec: number;
  volume: number;
  loop?: boolean;
  allowPlayerClose: boolean;
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/")
      ) {
        return parsed.pathname.split("/")[2] || null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

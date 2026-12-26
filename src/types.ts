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

export const MEDIA_MODES: readonly MediaMode[] = ["art", "video", "screamer"];
export const BUILTIN_SFX_LIST: readonly BuiltinSfx[] = [
  "none",
  "bite",
  "screech",
  "heartbeat",
  "gong",
];
export const MAX_DURATION_SEC = 86400;

export function isMediaMode(value: unknown): value is MediaMode {
  return typeof value === "string" && (MEDIA_MODES as readonly string[]).includes(value);
}

export function isBuiltinSfx(value: unknown): value is BuiltinSfx {
  return (
    typeof value === "string" && (BUILTIN_SFX_LIST as readonly string[]).includes(value)
  );
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function isValidPreset(value: unknown): value is MediaPreset {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    p.id.trim().length > 0 &&
    typeof p.name === "string" &&
    p.name.trim().length > 0 &&
    isMediaMode(p.mode) &&
    typeof p.title === "string" &&
    typeof p.mediaUrl === "string" &&
    typeof p.audioUrl === "string" &&
    isBuiltinSfx(p.sfx) &&
    typeof p.durationSec === "number" &&
    Number.isFinite(p.durationSec) &&
    p.durationSec >= 0 &&
    p.durationSec <= MAX_DURATION_SEC &&
    typeof p.volume === "number" &&
    Number.isFinite(p.volume) &&
    p.volume >= 0 &&
    p.volume <= 100 &&
    (p.loop === undefined || typeof p.loop === "boolean") &&
    typeof p.allowPlayerClose === "boolean"
  );
}

export function parseMediaPayload(value: unknown): MediaPayload | null {
  if (typeof value !== "object" || value === null) return null;
  const p = value as Record<string, unknown>;
  if (
    !isMediaMode(p.mode) ||
    typeof p.title !== "string" ||
    typeof p.mediaUrl !== "string" ||
    typeof p.audioUrl !== "string" ||
    !isBuiltinSfx(p.sfx) ||
    typeof p.durationSec !== "number" ||
    !Number.isFinite(p.durationSec) ||
    typeof p.volume !== "number" ||
    !Number.isFinite(p.volume) ||
    (p.loop !== undefined && typeof p.loop !== "boolean") ||
    typeof p.allowPlayerClose !== "boolean"
  ) {
    return null;
  }

  let targets: "ALL" | string[];
  if (p.targets === "ALL") {
    targets = "ALL";
  } else if (
    Array.isArray(p.targets) &&
    p.targets.every((item): item is string => typeof item === "string")
  ) {
    targets = p.targets;
  } else {
    return null;
  }

  return {
    mode: p.mode,
    title: p.title,
    mediaUrl: p.mediaUrl,
    audioUrl: p.audioUrl,
    sfx: p.sfx,
    durationSec: clampNumber(p.durationSec, 0, MAX_DURATION_SEC),
    volume: clampNumber(p.volume, 0, 100),
    loop: p.loop,
    targets,
    allowPlayerClose: p.allowPlayerClose,
  };
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase().replace(/^(www|m)\./, "");
    let candidate: string | null = null;
    if (host === "youtu.be") {
      candidate = parsed.pathname.slice(1).split("/")[0] || null;
    } else if (
      host === "youtube.com" ||
      host === "youtube-nocookie.com" ||
      host === "music.youtube.com"
    ) {
      if (parsed.pathname === "/watch") {
        candidate = parsed.searchParams.get("v");
      } else if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/") ||
        parsed.pathname.startsWith("/live/")
      ) {
        candidate = parsed.pathname.split("/")[2] || null;
      }
    }
    return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

import "./stage.css";
import OBR from "@owlbear-rodeo/sdk";
import { TRANSLATIONS, Lang } from "./i18n";
import { startDetailedSkullScreamer } from "./skullScreamer";
import {
  BuiltinSfx,
  clampNumber,
  extractYouTubeId,
  isBuiltinSfx,
  isMediaMode,
  MAX_DURATION_SEC,
  MediaMode,
  MINI_POPOVER_ID,
  MODAL_ID,
} from "./types";
import {
  hasSuspendedSfx,
  playBuiltinSfx,
  resumeSuspendedSfx,
  stopAllSfx,
} from "./sfx";

const stageEl = document.getElementById("stage") as HTMLDivElement;
const backdropEl = document.getElementById("backdrop") as HTMLDivElement;
const mediaContainer = document.getElementById("media-container") as HTMLDivElement;
const captionBar = document.getElementById("caption-bar") as HTMLDivElement;
const captionTitle = document.getElementById("caption-title") as HTMLHeadingElement;
const closeBtn = document.getElementById("close-btn") as HTMLButtonElement;

const params = new URLSearchParams(window.location.search);
const rawMode = params.get("mode");
const mode: MediaMode = isMediaMode(rawMode) ? rawMode : "art";
const title = params.get("title") || "";
const mediaUrl = params.get("media") || "";
const audioUrl = params.get("audio") || "";
const rawSfx = params.get("sfx");
const sfx: BuiltinSfx = isBuiltinSfx(rawSfx) ? rawSfx : "none";

function parseFiniteParam(name: string, fallback: number): number {
  const raw = params.get(name);
  if (raw === null || raw.trim() === "") return fallback;
  const num = Number(raw);
  return Number.isFinite(num) ? num : fallback;
}

const durationSec = clampNumber(parseFiniteParam("duration", 0), 0, MAX_DURATION_SEC);
const volume = clampNumber(parseFiniteParam("volume", 80), 0, 100);
const loop = params.get("loop") === "1";
const allowPlayerClose = params.get("close") !== "0";
const rawLang = params.get("lang");
const lang: Lang =
  rawLang && Object.prototype.hasOwnProperty.call(TRANSLATIONS, rawLang)
    ? (rawLang as Lang)
    : "ru";
const isMini = params.get("mini") === "1";

const bundledVideosPrefix = new URL(
  `${import.meta.env.BASE_URL}videos/`,
  window.location.origin
).href;

let closed = false;
let closeEnabled = false;
let durationTimerId: number | null = null;
let sfxCheckTimerId: number | null = null;
let stopScreamer: (() => void) | null = null;
let videoEl: HTMLVideoElement | null = null;
let iframeEl: HTMLIFrameElement | null = null;
let audioEl: HTMLAudioElement | null = null;
let unmuteBtn: HTMLButtonElement | null = null;

function enableCloseControls(): void {
  if (closeEnabled) return;
  closeEnabled = true;
  closeBtn.classList.remove("hidden");
  closeBtn.title = TRANSLATIONS[lang].closeOverlay;
  closeBtn.setAttribute("aria-label", TRANSLATIONS[lang].closeOverlay);
  closeBtn.addEventListener("click", closeStage);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStage();
  });
}

function showUnmuteButton(): void {
  if (isMini || closed || unmuteBtn || volume <= 0) return;
  unmuteBtn = document.createElement("button");
  unmuteBtn.type = "button";
  unmuteBtn.className = "unmute-btn";
  unmuteBtn.textContent = TRANSLATIONS[lang].enableAudio;
  unmuteBtn.addEventListener("click", () => {
    if (videoEl) {
      videoEl.muted = false;
      videoEl.volume = volume / 100;
      void videoEl.play().catch(() => {});
    }
    if (audioEl) {
      audioEl.volume = volume / 100;
      void audioEl.play().catch(() => {});
    }
    resumeSuspendedSfx();
    unmuteBtn?.remove();
    unmuteBtn = null;
  });
  stageEl.appendChild(unmuteBtn);
}

function handleMediaError(): void {
  if (closed) return;
  enableCloseControls();
  if (!captionTitle.textContent) {
    captionTitle.textContent = TRANSLATIONS[lang].mediaLoadError;
    captionBar.classList.remove("hidden");
  }
}

function closeStage(): void {
  if (closed) return;
  closed = true;

  if (durationTimerId !== null) {
    window.clearTimeout(durationTimerId);
    durationTimerId = null;
  }
  if (sfxCheckTimerId !== null) {
    window.clearTimeout(sfxCheckTimerId);
    sfxCheckTimerId = null;
  }
  if (stopScreamer) {
    stopScreamer();
    stopScreamer = null;
  }
  if (videoEl) {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    videoEl = null;
  }
  if (iframeEl) {
    iframeEl.src = "about:blank";
    iframeEl.remove();
    iframeEl = null;
  }
  if (audioEl) {
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
    audioEl = null;
  }
  stopAllSfx();

  const closeContainer = () => {
    const promise = isMini
      ? OBR.popover.close(MINI_POPOVER_ID)
      : OBR.modal.close(MODAL_ID);
    void promise.catch(() => {});
  };

  if (OBR.isAvailable) {
    if (OBR.isReady) {
      closeContainer();
    } else {
      OBR.onReady(closeContainer);
    }
  } else {
    window.close();
  }
}

function isVideoUrl(url: string): boolean {
  if (extractYouTubeId(url)) return true;
  const clean = url.split("?")[0].split("#")[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogv)$/.test(clean);
}

function resolveMediaUrl(url: string): string {
  if (!url) return "";
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.href;
  } catch {
    return "";
  }
}

function escapeCssUrl(url: string): string {
  return url
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n]/g, "");
}

function renderMedia(): void {
  if (mode === "screamer") {
    stageEl.classList.add("mode-screamer");
  }
  if (isMini) {
    stageEl.classList.add("mode-mini");
    const badge = document.createElement("div");
    badge.className = "mini-badge";
    badge.textContent = TRANSLATIONS[lang].miniMonitorBadge;
    stageEl.appendChild(badge);
  }

  const displayTitle =
    title || (mode === "screamer" ? TRANSLATIONS[lang].screamerFallbackTitle : "");
  if (displayTitle) {
    captionTitle.textContent = displayTitle;
    captionBar.classList.remove("hidden");
  }

  let handledSfx = false;
  const resolvedMedia = resolveMediaUrl(mediaUrl);

  if (mediaUrl && !resolvedMedia) {
    handleMediaError();
  } else if (resolvedMedia && (mode === "video" || isVideoUrl(resolvedMedia))) {
    const ytId = extractYouTubeId(resolvedMedia);
    if (ytId) {
      const safeYtId = encodeURIComponent(ytId);
      const iframe = document.createElement("iframe");
      const muteParam = isMini || volume === 0 ? "&mute=1" : "";
      const loopParam = loop ? `&loop=1&playlist=${safeYtId}` : "";
      iframe.src = `https://www.youtube.com/embed/${safeYtId}?autoplay=1&rel=0${muteParam}${loopParam}`;
      iframe.allow = "autoplay; encrypted-media; fullscreen";
      iframe.allowFullscreen = true;
      iframeEl = iframe;
      mediaContainer.appendChild(iframe);
    } else {
      const video = document.createElement("video");
      video.src = resolvedMedia;
      video.autoplay = true;
      video.loop = loop;
      video.muted = isMini || volume === 0;
      video.controls =
        !isMini &&
        mode !== "screamer" &&
        !resolvedMedia.startsWith(bundledVideosPrefix);
      video.playsInline = true;
      video.volume = isMini ? 0 : volume / 100;
      video.addEventListener("ended", () => {
        if (!closed && !loop && durationSec === 0) closeStage();
      });
      video.addEventListener("error", handleMediaError);
      videoEl = video;
      mediaContainer.appendChild(video);
      void video.play().catch(() => {
        if (closed) return;
        video.muted = true;
        void video.play().catch(() => {});
        if (!isMini && volume > 0) {
          showUnmuteButton();
        }
      });
    }
  } else if (resolvedMedia) {
    backdropEl.style.backgroundImage = `url("${escapeCssUrl(resolvedMedia)}")`;
    const img = document.createElement("img");
    img.src = resolvedMedia;
    img.alt = displayTitle || "Media";
    img.addEventListener("error", handleMediaError);
    mediaContainer.appendChild(img);
  } else if (mode === "screamer") {
    stopScreamer = startDetailedSkullScreamer({
      stageEl,
      mediaContainer,
      sfx: isMini ? "none" : sfx,
      volume,
    });
    handledSfx = true;
  }

  if (!isMini && !handledSfx && sfx !== "none") {
    playBuiltinSfx(sfx, volume);
  }

  if (!isMini && volume > 0 && hasSuspendedSfx()) {
    sfxCheckTimerId = window.setTimeout(() => {
      sfxCheckTimerId = null;
      if (!closed && hasSuspendedSfx()) {
        showUnmuteButton();
      }
    }, 150);
  }

  const resolvedAudio = resolveMediaUrl(audioUrl);
  if (!isMini && resolvedAudio && mode !== "video" && volume > 0) {
    audioEl = new Audio(resolvedAudio);
    audioEl.loop = loop;
    audioEl.volume = volume / 100;
    audioEl.addEventListener("error", enableCloseControls);
    void audioEl.play().catch(() => {
      if (!closed) showUnmuteButton();
    });
  }

  if (allowPlayerClose || isMini) {
    enableCloseControls();
  }

  if (durationSec > 0) {
    durationTimerId = window.setTimeout(closeStage, durationSec * 1000);
  }
}

renderMedia();

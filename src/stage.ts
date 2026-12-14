import "./stage.css";
import OBR from "@owlbear-rodeo/sdk";
import { TRANSLATIONS, Lang } from "./i18n";
import { playBuiltinSfx } from "./sfx";
import { startDetailedSkullScreamer } from "./skullScreamer";
import {
  BuiltinSfx,
  extractYouTubeId,
  MediaMode,
  MINI_POPOVER_ID,
  MODAL_ID,
} from "./types";

const stageEl = document.getElementById("stage") as HTMLDivElement;
const backdropEl = document.getElementById("backdrop") as HTMLDivElement;
const mediaContainer = document.getElementById("media-container") as HTMLDivElement;
const captionBar = document.getElementById("caption-bar") as HTMLDivElement;
const captionTitle = document.getElementById("caption-title") as HTMLHeadingElement;
const closeBtn = document.getElementById("close-btn") as HTMLButtonElement;

const params = new URLSearchParams(window.location.search);
const mode = (params.get("mode") as MediaMode) || "art";
const title = params.get("title") || "";
const mediaUrl = params.get("media") || "";
const audioUrl = params.get("audio") || "";
const sfx = (params.get("sfx") as BuiltinSfx) || "none";
const durationSec = Math.max(0, Number(params.get("duration")) || 0);
const volume = Math.max(0, Math.min(100, Number(params.get("volume")) || 80));
const loop = params.get("loop") === "1";
const allowPlayerClose = params.get("close") !== "0";
const lang = (params.get("lang") as Lang) || "ru";
const isMini = params.get("mini") === "1";

let audioEl: HTMLAudioElement | null = null;

function closeStage(): void {
  if (audioEl) {
    audioEl.pause();
    audioEl = null;
  }
  if (OBR.isAvailable) {
    if (isMini) {
      void OBR.popover.close(MINI_POPOVER_ID);
    } else {
      void OBR.modal.close(MODAL_ID);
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
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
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

  if (resolvedMedia && (mode === "video" || isVideoUrl(resolvedMedia))) {
    const ytId = extractYouTubeId(resolvedMedia);
    if (ytId) {
      const iframe = document.createElement("iframe");
      const muteParam = isMini ? "&mute=1" : "";
      const loopParam = loop ? `&loop=1&playlist=${ytId}` : "";
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0${muteParam}${loopParam}`;
      iframe.allow = "autoplay; encrypted-media; fullscreen";
      iframe.allowFullscreen = true;
      mediaContainer.appendChild(iframe);
    } else {
      const video = document.createElement("video");
      video.src = resolvedMedia;
      video.autoplay = true;
      video.loop = loop;
      video.muted = isMini;
      video.controls = !isMini && mode !== "screamer" && !resolvedMedia.includes("/videos/");
      video.playsInline = true;
      video.volume = isMini ? 0 : volume / 100;
      video.addEventListener("ended", () => {
        if (!loop && durationSec === 0) closeStage();
      });
      mediaContainer.appendChild(video);
      void video.play().catch(() => {
        video.muted = true;
        void video.play().catch(() => {});
        if (!isMini) {
          const unmuteBtn = document.createElement("button");
          unmuteBtn.type = "button";
          unmuteBtn.className = "unmute-btn";
          unmuteBtn.textContent = lang === "ru" ? "Включить звук" : "Tap for sound";
          unmuteBtn.addEventListener("click", () => {
            video.muted = false;
            unmuteBtn.remove();
          });
          stageEl.appendChild(unmuteBtn);
        }
      });
    }
  } else if (resolvedMedia) {
    backdropEl.style.backgroundImage = `url("${resolvedMedia}")`;
    const img = document.createElement("img");
    img.src = resolvedMedia;
    img.alt = displayTitle || "Media";
    mediaContainer.appendChild(img);
  } else if (mode === "screamer") {
    startDetailedSkullScreamer({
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

  if (!isMini && audioUrl && mode !== "video") {
    audioEl = new Audio(audioUrl);
    audioEl.loop = loop;
    audioEl.volume = volume / 100;
    void audioEl.play().catch(() => {});
  }

  if (allowPlayerClose || isMini) {
    closeBtn.classList.remove("hidden");
    closeBtn.title = TRANSLATIONS[lang].closeOverlay;
    closeBtn.addEventListener("click", closeStage);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeStage();
    });
  }

  if (durationSec > 0) {
    window.setTimeout(closeStage, durationSec * 1000);
  }
}

renderMedia();

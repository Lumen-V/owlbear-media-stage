import "./stage.css";
import OBR from "@owlbear-rodeo/sdk";
import { TRANSLATIONS, Lang } from "./i18n";
import { playBuiltinSfx } from "./sfx";
import { BuiltinSfx, extractYouTubeId, MediaMode, MODAL_ID } from "./types";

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
const allowPlayerClose = params.get("close") !== "0";
const lang = (params.get("lang") as Lang) || "ru";

let audioEl: HTMLAudioElement | null = null;

function closeStage(): void {
  if (audioEl) {
    audioEl.pause();
    audioEl = null;
  }
  if (OBR.isAvailable) {
    void OBR.modal.close(MODAL_ID);
  } else {
    window.close();
  }
}

function renderFallbackHorror(): void {
  mediaContainer.innerHTML = `
    <svg class="horror-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff1e1e" />
          <stop offset="55%" stop-color="#991b1b" />
          <stop offset="100%" stop-color="#090204" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="90" fill="url(#eyeGlow)" />
      <path d="M18 100 Q100 22 182 100 Q100 178 18 100 Z" fill="#120306" stroke="#ef4444" stroke-width="4" />
      <circle cx="100" cy="100" r="34" fill="#dc2626" />
      <ellipse cx="100" cy="100" rx="8" ry="28" fill="#050102" />
      <circle cx="92" cy="88" r="4" fill="#fecaca" opacity="0.8" />
    </svg>
  `;
}

function renderMedia(): void {
  if (mode === "screamer") {
    stageEl.classList.add("mode-screamer");
  }

  const displayTitle =
    title || (mode === "screamer" ? TRANSLATIONS[lang].screamerFallbackTitle : "");
  if (displayTitle) {
    captionTitle.textContent = displayTitle;
    captionBar.classList.remove("hidden");
  }

  if (mode === "video" && mediaUrl) {
    const ytId = extractYouTubeId(mediaUrl);
    if (ytId) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
      iframe.allow = "autoplay; encrypted-media; fullscreen";
      iframe.allowFullscreen = true;
      mediaContainer.appendChild(iframe);
    } else {
      const video = document.createElement("video");
      video.src = mediaUrl;
      video.autoplay = true;
      video.controls = true;
      video.playsInline = true;
      video.volume = volume / 100;
      video.addEventListener("ended", () => {
        if (durationSec === 0) closeStage();
      });
      mediaContainer.appendChild(video);
    }
  } else if (mediaUrl) {
    backdropEl.style.backgroundImage = `url("${mediaUrl}")`;
    const img = document.createElement("img");
    img.src = mediaUrl;
    img.alt = displayTitle || "Media";
    mediaContainer.appendChild(img);
  } else if (mode === "screamer") {
    renderFallbackHorror();
  }

  if (sfx !== "none") {
    playBuiltinSfx(sfx, volume);
  }

  if (audioUrl && mode !== "video") {
    audioEl = new Audio(audioUrl);
    audioEl.volume = volume / 100;
    void audioEl.play().catch(() => {
      // Autoplay might be blocked if user hasn't interacted yet
    });
  }

  if (allowPlayerClose) {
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

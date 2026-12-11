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
  const flash = document.createElement("div");
  flash.className = "bite-impact-flash";
  stageEl.appendChild(flash);

  mediaContainer.innerHTML = `
    <svg class="horror-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="skullAura" cx="50%" cy="45%" r="52%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.55" />
          <stop offset="65%" stop-color="#7f1d1d" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="boneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f5f5f4" />
          <stop offset="65%" stop-color="#d6d3d1" />
          <stop offset="100%" stop-color="#78716c" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="115" r="108" fill="url(#skullAura)" />

      <!-- Lower Jaw (animates open then snaps shut!) -->
      <g class="skull-jaw">
        <path d="M72 146 L66 178 Q120 212 174 178 L168 146 L154 156 L86 156 Z"
              fill="url(#boneGrad)" stroke="#1c1917" stroke-width="3.5" stroke-linejoin="round" />
        <!-- Sharp lower fangs & teeth -->
        <polygon points="82,156 89,134 96,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
        <polygon points="97,156 103,140 109,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
        <polygon points="110,156 115,141 120,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
        <polygon points="120,156 125,141 130,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
        <polygon points="131,156 137,140 143,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
        <polygon points="144,156 151,134 158,156" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      </g>

      <!-- Upper Cranium -->
      <path d="M52 104 C52 52, 82 26, 120 26 C158 26, 188 52, 188 104 C188 122, 178 134, 172 142 L166 156 L74 156 L68 142 C62 134, 52 122, 52 104 Z"
            fill="url(#boneGrad)" stroke="#1c1917" stroke-width="3.5" stroke-linejoin="round" />

      <!-- Cracks -->
      <path d="M120 28 L114 48 L124 62 L117 78" fill="none" stroke="#44403c" stroke-width="2.2" stroke-linecap="round" />
      <path d="M164 60 L150 72 L156 84" fill="none" stroke="#44403c" stroke-width="2" stroke-linecap="round" />

      <!-- Eye Sockets -->
      <path d="M68 96 Q88 76 108 98 Q90 120 68 96 Z" fill="#090204" stroke="#1c1917" stroke-width="2.5" />
      <path d="M172 96 Q152 76 132 98 Q150 120 172 96 Z" fill="#090204" stroke="#1c1917" stroke-width="2.5" />

      <!-- Glowing Crimson Eyes -->
      <circle cx="88" cy="98" r="9" fill="#dc2626" />
      <circle cx="88" cy="98" r="4" fill="#fef2f2" />
      <circle cx="152" cy="98" r="9" fill="#dc2626" />
      <circle cx="152" cy="98" r="4" fill="#fef2f2" />

      <!-- Nasal Cavity -->
      <path d="M120 108 L109 132 L118 130 L120 122 L122 130 L131 132 Z" fill="#090204" />

      <!-- Upper Fangs & Teeth -->
      <polygon points="78,154 85,178 92,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      <polygon points="94,154 100,170 106,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      <polygon points="108,154 114,170 120,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      <polygon points="120,154 126,170 132,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      <polygon points="134,154 140,170 146,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
      <polygon points="148,154 155,178 162,154" fill="#fafaf9" stroke="#1c1917" stroke-width="2" />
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

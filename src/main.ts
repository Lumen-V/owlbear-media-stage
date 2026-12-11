import "./style.css";
import OBR, { Player, Theme } from "@owlbear-rodeo/sdk";
import { getInitialLang, Lang, saveLang, TRANSLATIONS } from "./i18n";
import {
  BuiltinSfx,
  CHANNEL_SHOW,
  CHANNEL_STOP,
  MediaMode,
  MediaPayload,
  MediaPreset,
  MODAL_ID,
} from "./types";

const PRESETS_KEY = "owlbear-media-stage:presets";

const appTitleEl = document.getElementById("app-title") as HTMLSpanElement;
const langBtn = document.getElementById("lang-btn") as HTMLButtonElement;
const gmOnlyNotice = document.getElementById("gm-only-notice") as HTMLDivElement;
const gmControls = document.getElementById("gm-controls") as HTMLDivElement;
const modePills = document.getElementById("mode-pills") as HTMLDivElement;
const titleLabel = document.getElementById("title-label") as HTMLSpanElement;
const titleInput = document.getElementById("title-input") as HTMLInputElement;
const mediaUrlLabel = document.getElementById("media-url-label") as HTMLSpanElement;
const mediaUrlInput = document.getElementById("media-url-input") as HTMLInputElement;
const audioUrlLabel = document.getElementById("audio-url-label") as HTMLSpanElement;
const audioUrlInput = document.getElementById("audio-url-input") as HTMLInputElement;
const audioField = document.getElementById("audio-field") as HTMLLabelElement;
const sfxLabel = document.getElementById("sfx-label") as HTMLSpanElement;
const sfxSelect = document.getElementById("sfx-select") as HTMLSelectElement;
const durationLabel = document.getElementById("duration-label") as HTMLSpanElement;
const durationSelect = document.getElementById("duration-select") as HTMLSelectElement;
const volumeLabel = document.getElementById("volume-label") as HTMLSpanElement;
const volumeInput = document.getElementById("volume-input") as HTMLInputElement;
const volumeValue = document.getElementById("volume-value") as HTMLSpanElement;
const allowCloseCheckbox = document.getElementById("allow-close") as HTMLInputElement;
const allowCloseText = document.getElementById("allow-close-text") as HTMLSpanElement;
const targetsLabel = document.getElementById("targets-label") as HTMLSpanElement;
const targetAllCheckbox = document.getElementById("target-all") as HTMLInputElement;
const targetAllText = document.getElementById("target-all-text") as HTMLSpanElement;
const playersList = document.getElementById("players-list") as HTMLDivElement;
const showBtn = document.getElementById("show-btn") as HTMLButtonElement;
const stopAllBtn = document.getElementById("stop-all-btn") as HTMLButtonElement;
const presetsHeaderText = document.getElementById("presets-header-text") as HTMLSpanElement;
const savePresetBtn = document.getElementById("save-preset-btn") as HTMLButtonElement;
const presetsList = document.getElementById("presets-list") as HTMLUListElement;

let currentLang: Lang = getInitialLang();
let currentMode: MediaMode = "art";
let partyPlayers: Player[] = [];
let selectedPlayerIds = new Set<string>();
let presets: MediaPreset[] = loadPresets();

function t() {
  return TRANSLATIONS[currentLang];
}

function getDefaultPresets(): MediaPreset[] {
  return [
    {
      id: "starter-crit-video",
      name: "Крит-провал: Видео-скример / Crit Fail",
      mode: "screamer",
      title: "КРИТИЧЕСКИЙ ПРОВАЛ",
      mediaUrl: "videos/crit-fail.mp4",
      audioUrl: "",
      sfx: "none",
      durationSec: 0,
      volume: 90,
      allowPlayerClose: true,
    },
    {
      id: "starter-enemy-crit",
      name: "Крит врага: Красный глаз / Enemy Crit",
      mode: "video",
      title: "КРИТИЧЕСКИЙ УДАР ВРАГА",
      mediaUrl: "videos/enemy-crit.mp4",
      audioUrl: "",
      sfx: "none",
      durationSec: 0,
      volume: 90,
      allowPlayerClose: true,
    },
    {
      id: "starter-player-crit",
      name: "Крит игрока / Уровень: Синий глаз",
      mode: "video",
      title: "КРИТИЧЕСКИЙ УСПЕХ",
      mediaUrl: "videos/player-crit.mp4",
      audioUrl: "",
      sfx: "none",
      durationSec: 0,
      volume: 90,
      allowPlayerClose: true,
    },
    {
      id: "starter-crit-fail",
      name: "Крит-провал: Укус черепа / Skull Bite",
      mode: "screamer",
      title: "КРИТИЧЕСКИЙ ПРОВАЛ",
      mediaUrl: "",
      audioUrl: "",
      sfx: "bite",
      durationSec: 2,
      volume: 90,
      allowPlayerClose: true,
    },
    {
      id: "starter-boss-gong",
      name: "Появление босса / Boss Intro",
      mode: "art",
      title: "Владыка Теней пробуждается…",
      mediaUrl: "",
      audioUrl: "",
      sfx: "gong",
      durationSec: 5,
      volume: 80,
      allowPlayerClose: true,
    },
  ];
}

function loadPresets(): MediaPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (!localStorage.getItem(`${PRESETS_KEY}:v3`)) {
          localStorage.setItem(`${PRESETS_KEY}:v3`, "1");
          const existingIds = new Set(parsed.map((p) => p?.id));
          const missing = getDefaultPresets().filter(
            (p) => !existingIds.has(p.id)
          );
          if (missing.length > 0) {
            const updated = [...missing, ...parsed];
            localStorage.setItem(PRESETS_KEY, JSON.stringify(updated));
            return updated;
          }
        }
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return getDefaultPresets();
}

function savePresets(): void {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // ignore
  }
}

function applyTheme(theme: Theme): void {
  document.body.classList.toggle("light", theme.mode === "LIGHT");
  document.documentElement.style.setProperty("--primary", theme.primary.main);
}

function applyLanguage(): void {
  const tr = t();
  document.documentElement.lang = currentLang;
  appTitleEl.textContent = tr.appTitle;
  langBtn.textContent = currentLang === "ru" ? "EN" : "RU";
  gmOnlyNotice.textContent = tr.gmOnly;
  titleLabel.textContent = tr.titleLabel;
  titleInput.placeholder = tr.titlePlaceholder;
  mediaUrlLabel.textContent = tr.mediaUrlLabel;
  mediaUrlInput.placeholder = tr.mediaUrlPlaceholder;
  audioUrlLabel.textContent = tr.audioUrlLabel;
  audioUrlInput.placeholder = tr.audioUrlPlaceholder;
  sfxLabel.textContent = tr.sfxLabel;
  durationLabel.textContent = tr.durationLabel;
  volumeLabel.textContent = tr.volumeLabel;
  allowCloseText.textContent = tr.allowClose;
  targetsLabel.textContent = tr.targetsLabel;
  targetAllText.textContent = tr.targetAll;
  showBtn.textContent = tr.showBtn;
  stopAllBtn.textContent = tr.stopAllBtn;
  presetsHeaderText.textContent = tr.presetsHeader;
  savePresetBtn.textContent = `+ ${tr.savePresetBtn}`;

  modePills.querySelectorAll<HTMLButtonElement>(".pill").forEach((btn) => {
    const m = btn.dataset.mode as MediaMode | undefined;
    if (m) btn.textContent = tr.modes[m];
  });

  Array.from(sfxSelect.options).forEach((opt) => {
    const val = opt.value as BuiltinSfx;
    opt.textContent = tr.sfxOptions[val];
  });

  Array.from(durationSelect.options).forEach((opt) => {
    if (opt.value === "0") opt.textContent = tr.durationManual;
    else opt.textContent = `${opt.value} ${tr.secondsShort}`;
  });

  renderPlayers();
  renderPresets();
}

function setMode(mode: MediaMode): void {
  currentMode = mode;
  modePills.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
  modePills.querySelector(`[data-mode="${mode}"]`)?.classList.add("active");
  audioField.classList.toggle("hidden", mode === "video");

  if (mode === "screamer") {
    sfxSelect.value = "bite";
    durationSelect.value = "2";
  } else if (mode === "art") {
    if (sfxSelect.value === "screech") sfxSelect.value = "none";
    durationSelect.value = "0";
  } else {
    sfxSelect.value = "none";
    durationSelect.value = "0";
  }
}

function renderPlayers(): void {
  playersList.innerHTML = "";
  const nonGm = partyPlayers.filter((p) => p.role !== "GM");
  if (nonGm.length === 0) {
    const span = document.createElement("span");
    span.style.fontSize = "11px";
    span.style.color = "var(--text-muted)";
    span.textContent = t().noPlayers;
    playersList.appendChild(span);
    return;
  }

  for (const player of nonGm) {
    const label = document.createElement("label");
    label.className = "player-chip";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = selectedPlayerIds.has(player.id);
    cb.addEventListener("change", () => {
      if (cb.checked) selectedPlayerIds.add(player.id);
      else selectedPlayerIds.delete(player.id);
    });
    const nameSpan = document.createElement("span");
    nameSpan.textContent = player.name;
    label.append(cb, nameSpan);
    playersList.appendChild(label);
  }
}

function renderPresets(): void {
  const tr = t();
  presetsList.innerHTML = "";
  for (const preset of presets) {
    const li = document.createElement("li");
    li.className = "preset-item";

    const meta = document.createElement("div");
    meta.className = "preset-meta";

    const badge = document.createElement("span");
    badge.className = "preset-badge";
    badge.textContent = tr.modes[preset.mode];

    const name = document.createElement("span");
    name.className = "preset-name";
    name.textContent = preset.name;
    meta.append(badge, name);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "preset-del";
    del.textContent = "×";
    del.title = tr.deletePreset;
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      presets = presets.filter((p) => p.id !== preset.id);
      savePresets();
      renderPresets();
    });

    li.addEventListener("click", () => {
      setMode(preset.mode);
      titleInput.value = preset.title;
      mediaUrlInput.value = preset.mediaUrl;
      audioUrlInput.value = preset.audioUrl;
      sfxSelect.value = preset.sfx;
      durationSelect.value = String(preset.durationSec);
      volumeInput.value = String(preset.volume);
      volumeValue.textContent = `${preset.volume}%`;
      allowCloseCheckbox.checked = preset.allowPlayerClose;
    });

    li.append(meta, del);
    presetsList.appendChild(li);
  }
}

function buildPayload(): MediaPayload {
  const targets: "ALL" | string[] = targetAllCheckbox.checked
    ? "ALL"
    : Array.from(selectedPlayerIds);

  return {
    mode: currentMode,
    title: titleInput.value.trim(),
    mediaUrl: mediaUrlInput.value.trim(),
    audioUrl: audioUrlInput.value.trim(),
    sfx: sfxSelect.value as BuiltinSfx,
    durationSec: Number(durationSelect.value) || 0,
    volume: Number(volumeInput.value) || 80,
    targets,
    allowPlayerClose: allowCloseCheckbox.checked,
  };
}

function openStageModal(payload: MediaPayload): void {
  const stageUrl = new URL("stage.html", window.location.href);
  stageUrl.searchParams.set("mode", payload.mode);
  stageUrl.searchParams.set("title", payload.title);
  stageUrl.searchParams.set("media", payload.mediaUrl);
  stageUrl.searchParams.set("audio", payload.audioUrl);
  stageUrl.searchParams.set("sfx", payload.sfx);
  stageUrl.searchParams.set("duration", String(payload.durationSec));
  stageUrl.searchParams.set("volume", String(payload.volume));
  stageUrl.searchParams.set("close", payload.allowPlayerClose ? "1" : "0");
  stageUrl.searchParams.set("lang", currentLang);

  void OBR.modal.open({
    id: MODAL_ID,
    url: stageUrl.toString(),
    fullScreen: true,
    hideBackdrop: true,
    hidePaper: true,
  });
}

function setupDomEvents(): void {
  langBtn.addEventListener("click", () => {
    currentLang = currentLang === "ru" ? "en" : "ru";
    saveLang(currentLang);
    applyLanguage();
  });

  modePills.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".pill");
    if (btn?.dataset.mode) {
      setMode(btn.dataset.mode as MediaMode);
    }
  });

  volumeInput.addEventListener("input", () => {
    volumeValue.textContent = `${volumeInput.value}%`;
  });

  targetAllCheckbox.addEventListener("change", () => {
    playersList.classList.toggle("hidden", targetAllCheckbox.checked);
  });

  showBtn.addEventListener("click", () => {
    const payload = buildPayload();
    void OBR.broadcast.sendMessage(CHANNEL_SHOW, payload, {
      destination: "ALL",
    });
  });

  stopAllBtn.addEventListener("click", () => {
    void OBR.broadcast.sendMessage(CHANNEL_STOP, {}, { destination: "ALL" });
  });

  savePresetBtn.addEventListener("click", () => {
    const payload = buildPayload();
    const label =
      payload.title ||
      `${t().modes[payload.mode]} #${presets.length + 1}`;
    presets.unshift({
      id: crypto.randomUUID(),
      name: label,
      mode: payload.mode,
      title: payload.title,
      mediaUrl: payload.mediaUrl,
      audioUrl: payload.audioUrl,
      sfx: payload.sfx,
      durationSec: payload.durationSec,
      volume: payload.volume,
      allowPlayerClose: payload.allowPlayerClose,
    });
    savePresets();
    renderPresets();
  });
}

async function init(): Promise<void> {
  setupDomEvents();
  applyLanguage();

  OBR.onReady(async () => {
    applyTheme(await OBR.theme.getTheme());
    OBR.theme.onChange(applyTheme);

    const [role, myPlayerId, players] = await Promise.all([
      OBR.player.getRole(),
      OBR.player.getId(),
      OBR.party.getPlayers(),
    ]);

    const isGm = role === "GM";
    gmControls.classList.toggle("hidden", !isGm);
    gmOnlyNotice.classList.toggle("hidden", isGm);

    partyPlayers = players;
    renderPlayers();

    OBR.party.onChange((updated) => {
      partyPlayers = updated;
      renderPlayers();
    });

    OBR.broadcast.onMessage(CHANNEL_SHOW, (event) => {
      const payload = event.data as MediaPayload;
      if (!payload) return;
      if (
        payload.targets === "ALL" ||
        isGm ||
        payload.targets.includes(myPlayerId)
      ) {
        openStageModal(payload);
      }
    });

    OBR.broadcast.onMessage(CHANNEL_STOP, () => {
      void OBR.modal.close(MODAL_ID);
    });
  });
}

void init();

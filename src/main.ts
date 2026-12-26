import "./style.css";
import OBR, { Player, Theme } from "@owlbear-rodeo/sdk";
import { getInitialLang, Lang, saveLang, TRANSLATIONS } from "./i18n";
import {
  BuiltinSfx,
  CHANNEL_SHOW,
  CHANNEL_STOP,
  clampNumber,
  isValidPreset,
  MAX_DURATION_SEC,
  MediaMode,
  MediaPayload,
  MediaPreset,
  MINI_POPOVER_ID,
  MODAL_ID,
  parseMediaPayload,
} from "./types";

const PRESETS_KEY = "owlbear-media-stage:presets";
const SYNCED_STARTERS_KEY = "owlbear-media-stage:synced-starters";
const GM_MINI_KEY = "owlbear-media-stage:gm-always-mini";

const LEGACY_STARTER_IDS = [
  "starter-crit-video",
  "starter-enemy-crit",
  "starter-player-crit",
  "starter-crit-fail",
  "starter-boss-gong",
];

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
const loopCheckbox = document.getElementById("loop-checkbox") as HTMLInputElement;
const loopLabel = document.getElementById("loop-label") as HTMLSpanElement;
const allowCloseCheckbox = document.getElementById("allow-close") as HTMLInputElement;
const allowCloseText = document.getElementById("allow-close-text") as HTMLSpanElement;
const targetsLabel = document.getElementById("targets-label") as HTMLSpanElement;
const targetAllCheckbox = document.getElementById("target-all") as HTMLInputElement;
const targetAllText = document.getElementById("target-all-text") as HTMLSpanElement;
const playersList = document.getElementById("players-list") as HTMLDivElement;
const gmAlwaysMiniCheckbox = document.getElementById("gm-always-mini") as HTMLInputElement;
const gmMiniLabel = document.getElementById("gm-mini-label") as HTMLSpanElement;
const showBtn = document.getElementById("show-btn") as HTMLButtonElement;
const testBtn = document.getElementById("test-btn") as HTMLButtonElement;
const stopAllBtn = document.getElementById("stop-all-btn") as HTMLButtonElement;
const statusHint = document.getElementById("status-hint") as HTMLDivElement;
const presetsHeaderText = document.getElementById("presets-header-text") as HTMLSpanElement;
const savePresetBtn = document.getElementById("save-preset-btn") as HTMLButtonElement;
const exportBtn = document.getElementById("export-btn") as HTMLButtonElement;
const importBtn = document.getElementById("import-btn") as HTMLButtonElement;
const importFile = document.getElementById("import-file") as HTMLInputElement;
const filterPills = document.getElementById("filter-pills") as HTMLDivElement;
const presetsList = document.getElementById("presets-list") as HTMLUListElement;

let currentLang: Lang = getInitialLang();
let currentMode: MediaMode = "art";
let activeFilter: "all" | MediaMode = "all";
let isGm = false;
let myPlayerId = "";
let myConnectionId = "";
let partyPlayers: Player[] = [];
let selectedPlayerIds = new Set<string>();
let presets: MediaPreset[] = loadPresets();
let statusTimerId: number | null = null;

function showStatus(message: string, isError = false): void {
  if (statusTimerId !== null) {
    window.clearTimeout(statusTimerId);
    statusTimerId = null;
  }
  statusHint.textContent = message;
  statusHint.classList.toggle("error", isError);
  statusHint.classList.remove("hidden");
  statusTimerId = window.setTimeout(() => {
    statusHint.classList.add("hidden");
    statusTimerId = null;
  }, 4000);
}

function updateRoleUi(role: "GM" | "PLAYER"): void {
  isGm = role === "GM";
  gmControls.classList.toggle("hidden", !isGm);
  gmOnlyNotice.classList.toggle("hidden", isGm);
}

function pruneSelectedPlayers(): void {
  const validIds = new Set(
    partyPlayers.filter((p) => p.role !== "GM").map((p) => p.id)
  );
  for (const id of [...selectedPlayerIds]) {
    if (!validIds.has(id)) {
      selectedPlayerIds.delete(id);
    }
  }
}

function isSenderGm(connectionId: string): boolean {
  if (isGm && myConnectionId && connectionId === myConnectionId) return true;
  return partyPlayers.some(
    (p) => p.connectionId === connectionId && p.role === "GM"
  );
}

gmAlwaysMiniCheckbox.checked = loadGmMiniSetting();

function loadGmMiniSetting(): boolean {
  try {
    return localStorage.getItem(GM_MINI_KEY) === "1";
  } catch {
    return false;
  }
}

function t() {
  return TRANSLATIONS[currentLang];
}

function getDefaultPresets(): MediaPreset[] {
  return [
    {
      id: "starter-persona3-tarot",
      name: "Таро (Persona 3) / Tarot Loop",
      mode: "video",
      title: "",
      mediaUrl: "videos/persona3-tarot-loop.mp4",
      audioUrl: "",
      sfx: "none",
      durationSec: 0,
      volume: 90,
      loop: true,
      allowPlayerClose: true,
    },
    {
      id: "starter-death-edge",
      name: "Ты находишься на краю смерти",
      mode: "video",
      title: "Ты находишься на краю смерти",
      mediaUrl: "videos/death-edge.mp4",
      audioUrl: "",
      sfx: "none",
      durationSec: 0,
      volume: 90,
      loop: false,
      allowPlayerClose: true,
    },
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
      loop: false,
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
      loop: false,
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
      loop: false,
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
      loop: false,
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
      loop: false,
      allowPlayerClose: true,
    },
  ];
}

function parseSyncedStarterIds(): Set<string> {
  try {
    const syncedRaw = localStorage.getItem(SYNCED_STARTERS_KEY);
    if (!syncedRaw) return new Set<string>(LEGACY_STARTER_IDS);
    const parsed = JSON.parse(syncedRaw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id): id is string => typeof id === "string"));
    }
  } catch {
    // ignore corrupted sync tracker
  }
  return new Set<string>(LEGACY_STARTER_IDS);
}

function loadPresets(): MediaPreset[] {
  const defaults = getDefaultPresets();
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const valid: MediaPreset[] = parsed.filter(isValidPreset);
        let changed = valid.length !== parsed.length;
        const syncedIds = parseSyncedStarterIds();
        for (const starter of [...defaults].reverse()) {
          if (!syncedIds.has(starter.id)) {
            if (!valid.some((p) => p.id === starter.id)) {
              valid.unshift(starter);
              changed = true;
            }
            syncedIds.add(starter.id);
          }
        }
        try {
          localStorage.setItem(SYNCED_STARTERS_KEY, JSON.stringify([...syncedIds]));
          if (changed) {
            localStorage.setItem(PRESETS_KEY, JSON.stringify(valid));
          }
        } catch {
          // ignore storage write failure
        }
        return valid;
      }
    }
  } catch {
    // ignore corrupted presets JSON
  }
  try {
    localStorage.setItem(
      SYNCED_STARTERS_KEY,
      JSON.stringify(defaults.map((p) => p.id))
    );
  } catch {
    // ignore storage write failure
  }
  return defaults;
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
  loopLabel.textContent = tr.loopLabel;
  allowCloseText.textContent = tr.allowClose;
  gmMiniLabel.textContent = tr.gmMiniLabel;
  targetsLabel.textContent = tr.targetsLabel;
  targetAllText.textContent = tr.targetAll;
  showBtn.textContent = tr.showBtn;
  testBtn.textContent = tr.testBtn;
  stopAllBtn.textContent = tr.stopAllBtn;
  presetsHeaderText.textContent = tr.presetsHeader;
  savePresetBtn.textContent = `+ ${tr.savePresetBtn}`;
  exportBtn.textContent = tr.exportBtn;
  importBtn.textContent = tr.importBtn;

  modePills.querySelectorAll<HTMLButtonElement>(".pill").forEach((btn) => {
    const m = btn.dataset.mode as MediaMode | undefined;
    if (m) btn.textContent = tr.modes[m];
  });

  filterPills.querySelectorAll<HTMLButtonElement>(".filter-pill").forEach((btn) => {
    const f = btn.dataset.filter as "all" | MediaMode | undefined;
    if (f === "all") btn.textContent = tr.filterAll;
    else if (f) btn.textContent = tr.modes[f];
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
    loopCheckbox.checked = false;
  } else if (mode === "art") {
    if (sfxSelect.value === "screech" || sfxSelect.value === "bite") {
      sfxSelect.value = "none";
    }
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
  const filtered =
    activeFilter === "all"
      ? presets
      : presets.filter((p) => p.mode === activeFilter);

  for (const preset of filtered) {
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
      loopCheckbox.checked = Boolean(preset.loop);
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
  const rawDuration = Number(durationSelect.value);
  const durationSec = Number.isFinite(rawDuration)
    ? clampNumber(rawDuration, 0, MAX_DURATION_SEC)
    : 0;
  const rawVolume = Number(volumeInput.value);
  const volume = Number.isFinite(rawVolume)
    ? clampNumber(rawVolume, 0, 100)
    : 80;

  return {
    mode: currentMode,
    title: titleInput.value.trim(),
    mediaUrl: mediaUrlInput.value.trim(),
    audioUrl: currentMode === "video" ? "" : audioUrlInput.value.trim(),
    sfx: sfxSelect.value as BuiltinSfx,
    durationSec,
    volume,
    loop: loopCheckbox.checked,
    targets,
    allowPlayerClose: allowCloseCheckbox.checked,
  };
}

function buildStageUrl(payload: MediaPayload, mini: boolean): string {
  const stageUrl = new URL(
    `${import.meta.env.BASE_URL}stage.html`,
    window.location.origin
  );
  stageUrl.searchParams.set("mode", payload.mode);
  stageUrl.searchParams.set("title", payload.title);
  stageUrl.searchParams.set("media", payload.mediaUrl);
  stageUrl.searchParams.set("audio", payload.audioUrl);
  stageUrl.searchParams.set("sfx", payload.sfx);
  stageUrl.searchParams.set("duration", String(payload.durationSec));
  stageUrl.searchParams.set("volume", String(payload.volume));
  stageUrl.searchParams.set("loop", payload.loop ? "1" : "0");
  stageUrl.searchParams.set("close", payload.allowPlayerClose ? "1" : "0");
  stageUrl.searchParams.set("lang", currentLang);
  if (mini) stageUrl.searchParams.set("mini", "1");
  return stageUrl.toString();
}

async function openStageModal(payload: MediaPayload): Promise<void> {
  try {
    await OBR.popover.close(MINI_POPOVER_ID);
  } catch {
    // ignore
  }
  try {
    await OBR.modal.open({
      id: MODAL_ID,
      url: buildStageUrl(payload, false),
      fullScreen: true,
      hideBackdrop: true,
      hidePaper: true,
    });
  } catch {
    // ignore
  }
}

async function openMiniMonitor(payload: MediaPayload): Promise<void> {
  try {
    await OBR.modal.close(MODAL_ID);
  } catch {
    // ignore
  }
  try {
    const vpW = await OBR.viewport.getWidth();
    await OBR.popover.open({
      id: MINI_POPOVER_ID,
      url: buildStageUrl(payload, true),
      width: 300,
      height: 205,
      anchorReference: "POSITION",
      anchorPosition: { left: Math.max(16, vpW - 16), top: 16 },
      anchorOrigin: { horizontal: "RIGHT", vertical: "TOP" },
      transformOrigin: { horizontal: "RIGHT", vertical: "TOP" },
      hidePaper: true,
      disableClickAway: true,
    });
  } catch {
    // ignore
  }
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

  filterPills.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".filter-pill");
    if (!btn?.dataset.filter) return;
    activeFilter = btn.dataset.filter as "all" | MediaMode;
    filterPills
      .querySelectorAll(".filter-pill")
      .forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    renderPresets();
  });

  volumeInput.addEventListener("input", () => {
    volumeValue.textContent = `${volumeInput.value}%`;
  });

  targetAllCheckbox.addEventListener("change", () => {
    playersList.classList.toggle("hidden", targetAllCheckbox.checked);
  });

  gmAlwaysMiniCheckbox.addEventListener("change", () => {
    try {
      localStorage.setItem(GM_MINI_KEY, gmAlwaysMiniCheckbox.checked ? "1" : "0");
    } catch {
      // ignore
    }
  });

  showBtn.addEventListener("click", () => {
    const payload = buildPayload();
    if (Array.isArray(payload.targets) && payload.targets.length === 0) {
      showStatus(t().noTargetSelected, true);
      return;
    }
    void OBR.broadcast.sendMessage(CHANNEL_SHOW, payload, {
      destination: "ALL",
    });
  });

  testBtn.addEventListener("click", () => {
    const payload = buildPayload();
    void openStageModal(payload);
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
      loop: payload.loop,
      allowPlayerClose: payload.allowPlayerClose,
    });
    savePresets();
    renderPresets();
  });

  exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(presets, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "owlbear-media-presets.json";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  importBtn.addEventListener("click", () => {
    importFile.click();
  });

  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        showStatus(t().importInvalid, true);
        return;
      }
      const existingIds = new Set(presets.map((p) => p.id));
      const incoming: MediaPreset[] = [];
      let skipped = 0;
      for (const entry of parsed) {
        if (isValidPreset(entry) && !existingIds.has(entry.id)) {
          existingIds.add(entry.id);
          incoming.push({
            id: entry.id,
            name: entry.name,
            mode: entry.mode,
            title: entry.title,
            mediaUrl: entry.mediaUrl,
            audioUrl: entry.audioUrl,
            sfx: entry.sfx,
            durationSec: entry.durationSec,
            volume: entry.volume,
            loop: Boolean(entry.loop),
            allowPlayerClose: entry.allowPlayerClose,
          });
        } else {
          skipped += 1;
        }
      }
      if (incoming.length === 0) {
        showStatus(t().importNone, true);
        return;
      }
      presets = [...incoming, ...presets];
      savePresets();
      renderPresets();
      showStatus(t().importDone(incoming.length, skipped));
    } catch {
      showStatus(t().importInvalid, true);
    } finally {
      importFile.value = "";
    }
  });
}

async function init(): Promise<void> {
  setupDomEvents();
  applyLanguage();

  OBR.onReady(async () => {
    applyTheme(await OBR.theme.getTheme());
    OBR.theme.onChange(applyTheme);

    const [role, playerId, connectionId, players] = await Promise.all([
      OBR.player.getRole(),
      OBR.player.getId(),
      OBR.player.getConnectionId(),
      OBR.party.getPlayers(),
    ]);

    myPlayerId = playerId;
    myConnectionId = connectionId;
    updateRoleUi(role);

    partyPlayers = players;
    pruneSelectedPlayers();
    renderPlayers();

    OBR.player.onChange((player) => {
      myPlayerId = player.id;
      myConnectionId = player.connectionId;
      updateRoleUi(player.role);
    });

    OBR.party.onChange((updated) => {
      partyPlayers = updated;
      pruneSelectedPlayers();
      renderPlayers();
    });

    OBR.broadcast.onMessage(CHANNEL_SHOW, (event) => {
      if (!isSenderGm(event.connectionId)) return;
      const payload = parseMediaPayload(event.data);
      if (!payload) return;

      if (isGm) {
        // If targeted at specific player(s) OR GM prefers mini-monitor, open compact top-right preview!
        if (payload.targets !== "ALL" || gmAlwaysMiniCheckbox.checked) {
          void openMiniMonitor(payload);
        } else {
          void openStageModal(payload);
        }
        return;
      }

      if (payload.targets === "ALL" || payload.targets.includes(myPlayerId)) {
        void openStageModal(payload);
      }
    });

    OBR.broadcast.onMessage(CHANNEL_STOP, (event) => {
      if (!isSenderGm(event.connectionId)) return;
      void OBR.modal.close(MODAL_ID).catch(() => {});
      void OBR.popover.close(MINI_POPOVER_ID).catch(() => {});
    });
  });
}

void init();

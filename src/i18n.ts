export type Lang = "ru" | "en";

const LANG_KEY = "owlbear-media-stage:lang";

export interface Translations {
  appTitle: string;
  gmOnly: string;
  modes: {
    art: string;
    video: string;
    screamer: string;
  };
  titleLabel: string;
  titlePlaceholder: string;
  mediaUrlLabel: string;
  mediaUrlPlaceholder: string;
  audioUrlLabel: string;
  audioUrlPlaceholder: string;
  sfxLabel: string;
  sfxOptions: {
    none: string;
    bite: string;
    screech: string;
    heartbeat: string;
    gong: string;
  };
  durationLabel: string;
  durationManual: string;
  secondsShort: string;
  volumeLabel: string;
  allowClose: string;
  targetsLabel: string;
  targetAll: string;
  noPlayers: string;
  showBtn: string;
  stopAllBtn: string;
  savePresetBtn: string;
  presetsHeader: string;
  deletePreset: string;
  closeOverlay: string;
  screamerFallbackTitle: string;
}

const RU: Translations = {
  appTitle: "Медиа-сцена",
  gmOnly: "Панель управления доступна только Мастеру (GM). Когда Мастер запустит катсцену, арт или скример — они автоматически откроются у вас на экране.",
  modes: {
    art: "Арт / Сцена",
    video: "Катсцена",
    screamer: "Скример",
  },
  titleLabel: "Заголовок / Текст",
  titlePlaceholder: "Например: Критический провал! или Вход в склеп",
  mediaUrlLabel: "Ссылка на картинку или видео (URL / YouTube)",
  mediaUrlPlaceholder: "https://... (.png, .jpg, .gif, .mp4, YouTube)",
  audioUrlLabel: "Ссылка на звук / музыку (необязательно)",
  audioUrlPlaceholder: "https://... (.mp3, .ogg, .wav)",
  sfxLabel: "Встроенный звук:",
  sfxOptions: {
    none: "Без встроенного",
    bite: "Череп: укус и щелчок",
    screech: "Хоррор-скример",
    heartbeat: "Сердцебиение",
    gong: "Мрачный гонг",
  },
  durationLabel: "Автозакрытие:",
  durationManual: "Вручную",
  secondsShort: "сек",
  volumeLabel: "Громкость:",
  allowClose: "Игрок может закрыть",
  targetsLabel: "Кому показать:",
  targetAll: "Всем игрокам",
  noPlayers: "Нет других игроков в комнате",
  showBtn: "Показать на экране",
  stopAllBtn: "Закрыть у всех",
  savePresetBtn: "Сохранить пресет",
  presetsHeader: "Сохранённые пресеты",
  deletePreset: "Удалить",
  closeOverlay: "Закрыть",
  screamerFallbackTitle: "КРИТИЧЕСКИЙ ПРОВАЛ",
};

const EN: Translations = {
  appTitle: "Media Stage",
  gmOnly: "Controls are GM-only. When the GM triggers a cutscene, artwork, or jumpscare, it will appear automatically on your screen.",
  modes: {
    art: "Art / Scene",
    video: "Cutscene",
    screamer: "Jumpscare",
  },
  titleLabel: "Title / Caption",
  titlePlaceholder: "e.g. Critical Fail! or Entering the Crypt",
  mediaUrlLabel: "Image or Video URL (Direct / YouTube)",
  mediaUrlPlaceholder: "https://... (.png, .jpg, .gif, .mp4, YouTube)",
  audioUrlLabel: "Audio / Music URL (optional)",
  audioUrlPlaceholder: "https://... (.mp3, .ogg, .wav)",
  sfxLabel: "Built-in SFX:",
  sfxOptions: {
    none: "None",
    bite: "Skull Bite & Snap",
    screech: "Horror Screech",
    heartbeat: "Heartbeat",
    gong: "Doom Gong",
  },
  durationLabel: "Auto-close:",
  durationManual: "Manual",
  secondsShort: "s",
  volumeLabel: "Volume:",
  allowClose: "Player can close",
  targetsLabel: "Targets:",
  targetAll: "All players",
  noPlayers: "No other players in room",
  showBtn: "Show on Screen",
  stopAllBtn: "Stop for All",
  savePresetBtn: "Save Preset",
  presetsHeader: "Saved Presets",
  deletePreset: "Delete",
  closeOverlay: "Close",
  screamerFallbackTitle: "CRITICAL FAILURE",
};

export const TRANSLATIONS: Record<Lang, Translations> = { ru: RU, en: EN };

export function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ru" || saved === "en") return saved;
  } catch {
    // ignore
  }
  return navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

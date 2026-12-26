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
  loopLabel: string;
  allowClose: string;
  gmMiniLabel: string;
  targetsLabel: string;
  targetAll: string;
  noPlayers: string;
  showBtn: string;
  testBtn: string;
  stopAllBtn: string;
  savePresetBtn: string;
  exportBtn: string;
  importBtn: string;
  presetsHeader: string;
  filterAll: string;
  deletePreset: string;
  closeOverlay: string;
  enableAudio: string;
  mediaLoadError: string;
  noTargetSelected: string;
  importInvalid: string;
  importNone: string;
  importDone: (added: number, skipped: number) => string;
  miniMonitorBadge: string;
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
  loopLabel: "Повтор",
  allowClose: "Игрок может закрыть",
  gmMiniLabel: "Для GM всегда мини-окно (справа сверху)",
  targetsLabel: "Кому показать:",
  targetAll: "Всем игрокам",
  noPlayers: "Нет других игроков в комнате",
  showBtn: "Показать",
  testBtn: "Тест (мне)",
  stopAllBtn: "Закрыть у всех",
  savePresetBtn: "Сохранить",
  exportBtn: "Экспорт",
  importBtn: "Импорт",
  presetsHeader: "Пресеты",
  filterAll: "Все",
  deletePreset: "Удалить",
  closeOverlay: "Закрыть",
  enableAudio: "Включить звук",
  mediaLoadError: "Не удалось загрузить медиа",
  noTargetSelected: "Выберите хотя бы одного игрока",
  importInvalid: "Ошибка импорта: некорректный JSON",
  importNone: "Новые корректные пресеты не найдены",
  importDone: (added, skipped) =>
    skipped > 0
      ? `Импортировано: ${added}, пропущено: ${skipped}`
      : `Импортировано: ${added}`,
  miniMonitorBadge: "Монитор GM",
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
  loopLabel: "Loop",
  allowClose: "Player can close",
  gmMiniLabel: "Always use top-right mini-window for GM",
  targetsLabel: "Targets:",
  targetAll: "All players",
  noPlayers: "No other players in room",
  showBtn: "Show",
  testBtn: "Test (GM)",
  stopAllBtn: "Stop All",
  savePresetBtn: "Save",
  exportBtn: "Export",
  importBtn: "Import",
  presetsHeader: "Presets",
  filterAll: "All",
  deletePreset: "Delete",
  closeOverlay: "Close",
  enableAudio: "Enable audio",
  mediaLoadError: "Failed to load media",
  noTargetSelected: "Select at least one player",
  importInvalid: "Import failed: invalid JSON",
  importNone: "No new valid presets found",
  importDone: (added, skipped) =>
    skipped > 0
      ? `Imported: ${added}, skipped: ${skipped}`
      : `Imported: ${added}`,
  miniMonitorBadge: "GM Monitor",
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

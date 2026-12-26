# Media Stage & Screamers — Owlbear Rodeo Extension

[English](#english) | [Русский](#русский)

---

<a name="english"></a>
## English

An **Owlbear Rodeo 2.0** extension for GMs to display fullscreen artwork with audio, video cutscenes (direct `.mp4`/`.webm`/`.mov`/`.m4v`/`.ogv` or YouTube), and crit-fail jumpscares to all players or selected targets.

### Features
- **3 Modes**:
  - **Art / Scene**: smooth fade-in, blurred backdrop, bottom caption, and optional external audio track.
  - **Cutscene**: fullscreen direct video or YouTube player (`youtube.com`, `m.youtube.com`, `youtu.be`, `youtube-nocookie.com`, `music.youtube.com`, `/embed/`, `/shorts/`, `/live/`). Direct videos auto-close on finish when Loop is off and Auto-close is set to Manual. **Note:** YouTube embeds do not auto-close when playback ends; set an Auto-close timer or close manually.
  - **Jumpscare**: instant flash, crimson vignette, and either a video/image jumpscare or the built-in procedural **Skull Bite & Snap** animation.
- **GM Top-Right Mini-Monitor**: automatically opens a compact top-right preview for the GM when targeting specific player(s), or always when **Always use top-right mini-window for GM** is checked. The mini-monitor plays muted.
- **Test (GM)**: private local preview on the GM's screen without broadcasting to players.
- **Stop All**: broadcasts a close command to dismiss active modals and mini-monitors for everyone.
- **Target Players**: show to all players or pick specific connected non-GM players (ideal for individual Nat 1 horrors). Disconnected players are automatically pruned from the selection.
- **Playback Controls**:
  - **Volume** (0–100%): setting 0% cleanly mutes videos, YouTube embeds, external audio, and built-in Web Audio SFX.
  - **Loop**: loops direct video, YouTube embeds, and external audio (automatically cleared when switching to Jumpscare).
  - **Auto-close**: Manual or timed auto-close (2s, 3s, 5s, 10s, 20s).
  - **Player can close**: toggle whether players can dismiss the overlay with the close button or `Escape`. If media fails to load, the close button is unlocked automatically so players are never stuck.
  - **Autoplay Unmute Button**: when a browser blocks autoplay audio for `<video>`, `<audio>`, or Web Audio SFX, an **Enable audio** button appears to unlock sound with one click.
- **Built-in Web Audio SFX**: Skull Bite & Snap, Horror Screech, Heartbeat, Doom Gong.
- **Preset Library**:
  - Filter presets by **All**, **Art / Scene**, **Cutscene**, or **Jumpscare**.
  - **Save**, **Delete**, **Export JSON**, and **Import JSON** (validates every field and deduplicates by ID).
  - **Starter Sync**: newly added bundled starter presets are automatically prepended without overwriting your custom presets.
- **Bilingual UI (EN / RU)**.

### Bundled Starter Videos (`public/videos/`)
Five starter videos are bundled directly in the extension and ready to use out of the box:
- `public/videos/crit-fail.mp4` — Crit-Fail Video Screamer (`starter-crit-video`)
- `public/videos/enemy-crit.mp4` — Enemy Crit: Red Eye (`starter-enemy-crit`)
- `public/videos/player-crit.mp4` — Player Crit / Level Up: Blue Eye (`starter-player-crit`)
- `public/videos/death-edge.mp4` — On the Edge of Death (`starter-death-edge`)
- `public/videos/persona3-tarot-loop.mp4` — Tarot Loop (`starter-persona3-tarot`, looped by default)

### Option 1: Direct Connect (GitHub Pages — Recommended for Online Play)
1. Sign in to [Owlbear Rodeo](https://www.owlbear.rodeo).
2. Open **Profile → Extensions** and click **`+`** to add a custom extension.
3. Paste the manifest URL:
   `https://Lumen-V.github.io/owlbear-media-stage/manifest.json`
4. Enable **Media Stage & Screamers** in your room and refresh (`F5`).

### Option 2: Run Locally on Your PC (`localhost`) & Build
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Lumen-V/owlbear-media-stage.git
   cd owlbear-media-stage
   npm install
   ```
2. Start the local dev server:
   ```bash
   npm run dev
   ```
   *(On Windows PowerShell if `npm.ps1` is restricted, use `npm.cmd run dev`.)*
3. In **Owlbear Rodeo → Profile → Extensions → `+`**, paste:
   `http://localhost:5174/manifest.json`
4. Enable the extension in your room and refresh (`F5`). *(Local mode only works in your own browser while `npm run dev` is running.)*
5. To type-check and build for production:
   ```bash
   npm run build
   ```
   *(Or `npm.cmd run build` on Windows PowerShell.)*

---

<a name="русский"></a>
## Русский

Расширение для **Owlbear Rodeo 2.0**, позволяющее Мастеру выводить на экран игроков полноэкранные арты со звуком, видео-катсцены (прямые ссылки `.mp4`/`.webm`/`.mov`/`.m4v`/`.ogv` или YouTube) и скримеры при критических провалах.

### Возможности
- **3 режима**:
  - **Арт / Сцена**: плавное появление, размытый фон, заголовок снизу и опциональный внешний аудиофайл.
  - **Катсцена**: полноэкранное прямое видео или YouTube-ролик (`youtube.com`, `m.youtube.com`, `youtu.be`, `youtube-nocookie.com`, `music.youtube.com`, `/embed/`, `/shorts/`, `/live/`). Прямые видео автозакрываются по окончании при выключенном повторе и ручном таймере. **Важно:** встроенный плеер YouTube не умеет автозакрываться по окончании ролика — задайте таймер автозакрытия или закрывайте вручную.
  - **Скример**: мгновенная вспышка, красная виньетка и видео/изображение либо встроенная процедурная анимация **«Череп: укус и щелчок»**.
- **Мини-монитор GM справа сверху**: автоматически открывается у Мастера при показе выбранным игрокам, либо всегда, если включена опция **Для GM всегда мини-окно (справа сверху)**. Мини-окно всегда без звука.
- **Тест (мне)**: локальный предпросмотр только для Мастера без отправки игрокам.
- **Закрыть у всех**: принудительно закрывает активные окна и мини-монитор у всех участников комнаты.
- **Выбор получателей**: показать всем игрокам или только конкретным подключенным игрокам (не-GM). Вышедшие игроки автоматически убираются из выбора.
- **Управление воспроизведением**:
  - **Громкость** (0–100%): значение 0% полностью отключает звук видео, YouTube-встройки, внешнего аудио и встроенных звуков Web Audio.
  - **Повтор**: зацикливает прямое видео, YouTube и внешний аудиофайл (сбрасывается при переключении на режим Скример).
  - **Автозакрытие**: вручную или по таймеру (2, 3, 5, 10, 20 сек).
  - **Игрок может закрыть**: разрешить или запретить закрытие кнопкой или клавишей `Escape`. При ошибке загрузки медиа кнопка закрытия разблокируется автоматически, чтобы игрок не застрял на экране.
  - **Кнопка включения звука**: если браузер заблокировал автовоспроизведение звука для `<video>`, `<audio>` или Web Audio SFX, появляется кнопка **Включить звук**, запускающая аудио по одному нажатию.
- **Встроенные звуки (Web Audio)**: Череп: укус и щелчок, Хоррор-скример, Сердцебиение, Мрачный гонг.
- **Библиотека пресетов**:
  - Фильтры по типам: **Все**, **Арт / Сцена**, **Катсцена**, **Скример**.
  - **Сохранить**, **Удалить**, **Экспорт JSON** и **Импорт JSON** (полная проверка полей и защита от дубликатов по ID).
  - **Синхронизация стартовых пресетов**: новые встроенные пресеты добавляются в начало списка при обновлениях без перезаписи пользовательских.
- **Двуязычный интерфейс (RU / EN)**.

### Встроенные стартовые видео (`public/videos/`)
В расширение уже включены 5 готовых видеофайлов:
- `public/videos/crit-fail.mp4` — Крит-провал: видео-скример (`starter-crit-video`)
- `public/videos/enemy-crit.mp4` — Крит врага: красный глаз (`starter-enemy-crit`)
- `public/videos/player-crit.mp4` — Крит игрока / новый уровень: синий глаз (`starter-player-crit`)
- `public/videos/death-edge.mp4` — Ты находишься на краю смерти (`starter-death-edge`)
- `public/videos/persona3-tarot-loop.mp4` — Таро, Persona 3 (`starter-persona3-tarot`, по умолчанию с повтором)

### Вариант 1: Подключить сразу через GitHub Pages (для игры с игроками)
1. Войдите в аккаунт на [owlbear.rodeo](https://www.owlbear.rodeo).
2. Откройте **Profile → Extensions** и нажмите **`+`** для добавления своего расширения.
3. Вставьте ссылку на манифест:
   `https://Lumen-V.github.io/owlbear-media-stage/manifest.json`
4. Включите **Media Stage & Screamers** в комнате и обновите вкладку (`F5`).

### Вариант 2: Запустить локально (`localhost`) и сборка
1. Клонируйте репозиторий и установите зависимости:
   ```bash
   git clone https://github.com/Lumen-V/owlbear-media-stage.git
   cd owlbear-media-stage
   npm install
   ```
2. Запустите локальный сервер разработки:
   ```bash
   npm run dev
   ```
   *(В Windows PowerShell при запрете скриптов используйте `npm.cmd run dev`.)*
3. В **Owlbear Rodeo → Profile → Extensions → `+`** вставьте:
   `http://localhost:5174/manifest.json`
4. Включите расширение в комнате и обновите страницу (`F5`). *(Локальный вариант работает только в вашем браузере, пока запущен `npm run dev`.)*
5. Для проверки типов и продакшн-сборки:
   ```bash
   npm run build
   ```
   *(Или `npm.cmd run build` в Windows PowerShell.)*

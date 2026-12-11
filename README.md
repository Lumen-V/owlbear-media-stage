# Media Stage & Screamers — Owlbear Rodeo Extension

[English](#english) | [Русский](#русский)

---

<a name="english"></a>
## English

An **Owlbear Rodeo 2.0** extension for GMs to display fullscreen artwork with audio, video cutscenes (direct `.mp4`/`.webm` or YouTube), and crit-fail jumpscares to all players or selected targets.

### Features
- **3 Modes**:
  - **Art / Scene**: smooth fade-in, blurred backdrop, bottom caption, and optional audio track.
  - **Cutscene**: fullscreen video or YouTube player with auto-close on finish.
  - **Jumpscare**: instant flash, crimson vignette, and built-in **Crit-Fail Video Screamer** (`videos/crit-fail.mp4`) or procedural **Skull Bite & Snap** animation.
- **Target Players**: show to everyone or pick specific players (ideal for individual Nat 1 horrors).
- **Built-in Web Audio SFX**: Skull Bite & Snap, Horror Screech, Heartbeat, Doom Gong.
- **Saved Presets**: save and reuse your favorite scenes and jumpscares.
- **Bilingual UI (EN / RU)**.

### Option 1: Direct Connect (GitHub Pages — Recommended for Online Play)
1. Sign in to [Owlbear Rodeo](https://www.owlbear.rodeo).
2. Open **Profile → Extensions** and click **`+`** to add a custom extension.
3. Paste the manifest URL:
   `https://Lumen-V.github.io/owlbear-media-stage/manifest.json`
4. Enable **Media Stage & Screamers** in your room and refresh (`F5`).

### Option 2: Run Locally on Your PC (`localhost`)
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

---

<a name="русский"></a>
## Русский

Расширение для **Owlbear Rodeo 2.0**, позволяющее Мастеру выводить на экран игроков полноэкранные арты со звуком, видео-катсцены (`.mp4`/`.webm` или YouTube) и скримеры при критических провалах.

### Возможности
- **3 режима**:
  - **Арт / Сцена**: плавное появление, размытый фон, заголовок и фоновая музыка/звук.
  - **Катсцена**: полноэкранное видео или YouTube-ролик с автозакрытием.
  - **Скример**: красная виньетка и встроенный **Видео-скример крит-провала** (`videos/crit-fail.mp4`), либо встроенная анимация **«Череп: укус и щелчок»**.
- **Выбор получателей**: показать всем игрокам или только конкретным (например, при крит-провале у одного игрока).
- **Встроенные звуки (Web Audio)**: Череп: укус и щелчок, Хоррор-скример, Сердцебиение, Мрачный гонг.
- **Пресеты**: сохранение готовых сцен и скримеров для быстрого запуска.
- **Двуязычный интерфейс (RU / EN)**.

### Вариант 1: Подключить сразу через GitHub Pages (для игры с игроками)
1. Войдите в аккаунт на [owlbear.rodeo](https://www.owlbear.rodeo).
2. Откройте **Profile → Extensions** и нажмите **`+`** для добавления своего расширения.
3. Вставьте ссылку на манифест:
   `https://Lumen-V.github.io/owlbear-media-stage/manifest.json`
4. Включите **Media Stage & Screamers** в комнате и обновите вкладку (`F5`).

### Вариант 2: Запустить локально на компьютере (`localhost`)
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

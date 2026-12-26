import { playBuiltinSfx } from "./sfx";
import { BuiltinSfx } from "./types";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface CrackLine {
  points: Array<{ x: number; y: number }>;
  width: number;
}

function buildAnatomicalSkullMarkup(): string {
  return `
  <div class="skull-stage-wrap" id="skull-wrap">
    <svg id="skull-svg" class="detailed-skull-svg" viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Weathered ancient bone surface texture -->
        <filter id="boneGrain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="noise" />
          <feColorMatrix type="matrix" values="
            0 0 0 0 0.18
            0 0 0 0 0.14
            0 0 0 0 0.11
            0 0 0 0.28 0" in="noise" result="tintedNoise" />
          <feComposite in="tintedNoise" in2="SourceGraphic" operator="atop" result="textured" />
          <feBlend in="SourceGraphic" in2="textured" mode="multiply" />
        </filter>

        <filter id="eyeFlare" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- 3D Cranium Bone Shading -->
        <radialGradient id="craniumGrad" cx="50%" cy="34%" r="62%" fx="50%" fy="26%">
          <stop offset="0%" stop-color="#ebe4d6" />
          <stop offset="32%" stop-color="#cbc0ab" />
          <stop offset="65%" stop-color="#877a66" />
          <stop offset="88%" stop-color="#3c3229" />
          <stop offset="100%" stop-color="#19130f" />
        </radialGradient>

        <linearGradient id="cheekGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d8cebc" />
          <stop offset="50%" stop-color="#8e806b" />
          <stop offset="100%" stop-color="#2c231c" />
        </linearGradient>

        <linearGradient id="jawGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#b9ad97" />
          <stop offset="45%" stop-color="#9b8d77" />
          <stop offset="82%" stop-color="#534638" />
          <stop offset="100%" stop-color="#1c1511" />
        </linearGradient>

        <radialGradient id="socketAbyss" cx="50%" cy="48%" r="58%">
          <stop offset="0%" stop-color="#040102" />
          <stop offset="68%" stop-color="#0d0305" />
          <stop offset="100%" stop-color="#2a1612" />
        </radialGradient>

        <radialGradient id="eyeEmber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="22%" stop-color="#fde047" />
          <stop offset="48%" stop-color="#ef4444" />
          <stop offset="78%" stop-color="#991b1b" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#450a0a" stop-opacity="0" />
        </radialGradient>

        <linearGradient id="toothGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#574a3a" />
          <stop offset="22%" stop-color="#cfc5b2" />
          <stop offset="70%" stop-color="#efeae0" />
          <stop offset="100%" stop-color="#b9a990" />
        </linearGradient>

        <linearGradient id="lowerToothGrad" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stop-color="#574a3a" />
          <stop offset="22%" stop-color="#cfc5b2" />
          <stop offset="72%" stop-color="#efeae0" />
          <stop offset="100%" stop-color="#a83232" />
        </linearGradient>

        <radialGradient id="mouthThroat" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#020001" />
          <stop offset="75%" stop-color="#140204" />
          <stop offset="100%" stop-color="#2b060a" />
        </radialGradient>

        <radialGradient id="crimsonAura" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stop-color="#dc2626" stop-opacity="0.55" />
          <stop offset="55%" stop-color="#7f1d1d" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Crimson backing aura -->
      <circle cx="200" cy="210" r="195" fill="url(#crimsonAura)" />

      <!-- Pitch-black mouth/throat abyss visible behind jaw -->
      <path d="M118 242 L282 242 L292 335 Q200 370 108 335 Z" fill="url(#mouthThroat)" />

      <!-- LOWER JAW / MANDIBLE (animated group) -->
      <g id="skull-jaw" class="skull-jaw-group">
        <!-- Left & Right Mandibular Rami extending into TMJ behind cheekbones -->
        <path d="
          M 92 222
          L 116 218
          L 124 292
          Q 154 328 200 330
          Q 246 328 276 292
          L 284 218
          L 308 222
          L 302 298
          C 298 326, 286 352, 266 372
          L 234 402
          Q 200 416 166 402
          L 134 372
          C 114 352, 102 326, 98 298
          Z"
          fill="url(#jawGrad)" stroke="#120c09" stroke-width="4" stroke-linejoin="round" filter="url(#boneGrain)" />

        <!-- Jaw dark underside & chin cleft shading -->
        <path d="M132 364 Q200 388 268 364 L236 400 Q200 413 164 400 Z" fill="#241a14" opacity="0.72" />
        <path d="M199 354 L196 392 L204 392 Z" fill="#1b130f" opacity="0.65" />
        <!-- Mental foramina (jaw nerve holes) -->
        <ellipse cx="160" cy="356" rx="4.5" ry="3.2" fill="#120a07" />
        <ellipse cx="240" cy="356" rx="4.5" ry="3.2" fill="#120a07" />
        <!-- Jaw fracture lines -->
        <path d="M126 318 L142 336 L138 354" fill="none" stroke="#18100c" stroke-width="2.2" stroke-linecap="round" />
        <path d="M274 304 L256 326 L262 344" fill="none" stroke="#18100c" stroke-width="2.2" stroke-linecap="round" />

        <!-- Lower Gum Shadow -->
        <path d="M130 304 Q200 326 270 304 L264 324 Q200 344 136 324 Z" fill="#190808" />

        <!-- Lower Anatomical Teeth (Molars -> Canines -> Incisors) -->
        <path d="M130 306 L135 282 Q140 278 144 284 L145 309 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M144 310 L147 280 Q152 274 156 282 L158 313 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <!-- Lower Left Fang -->
        <path d="M157 314 L163 262 Q166 257 169 264 L173 317 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2.2" />
        <!-- Lower Incisors -->
        <path d="M172 317 L174 282 Q178 278 182 282 L183 319 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M183 319 L185 280 Q191 276 196 280 L198 320 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M202 320 L204 280 Q209 276 215 280 L217 319 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M217 319 L218 282 Q222 278 226 282 L228 317 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <!-- Lower Right Fang -->
        <path d="M227 317 L231 264 Q234 257 237 262 L243 314 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2.2" />
        <path d="M242 313 L244 282 Q248 274 253 280 L256 310 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M255 309 L256 284 Q260 278 265 282 L270 306 Z" fill="url(#lowerToothGrad)" stroke="#1a110d" stroke-width="2" />
      </g>

      <!-- UPPER CRANIUM & MAXILLA -->
      <g id="skull-cranium">
        <!-- Deep Temporal & Sub-Zygomatic Shadows behind cheeks -->
        <path d="M74 176 Q64 212 86 246 L124 242 L120 176 Z" fill="#130d0a" />
        <path d="M326 176 Q336 212 314 246 L276 242 L280 176 Z" fill="#130d0a" />

        <!-- Main Cranial Vault + Zygomatic Cheekbones + Maxilla -->
        <path d="
          M 200 22
          C 122 22, 68 68, 66 136
          C 65 158, 72 174, 82 188
          C 66 202, 66 226, 84 238
          C 98 247, 118 244, 130 258
          L 132 284
          Q 200 302 268 284
          L 270 258
          C 282 244, 302 247, 316 238
          C 334 226, 334 202, 318 188
          C 328 174, 335 158, 334 136
          C 332 68, 278 22, 200 22 Z"
          fill="url(#craniumGrad)" stroke="#120c09" stroke-width="4" stroke-linejoin="round" filter="url(#boneGrain)" />

        <!-- Zygomatic Cheekbone Sculpted Highlights & Underside Hollows -->
        <path d="M84 206 Q104 220 130 230 L124 252 Q96 244 82 230 Z" fill="#231914" opacity="0.82" />
        <path d="M316 206 Q296 220 270 230 L276 252 Q304 244 318 230 Z" fill="#231914" opacity="0.82" />
        <path d="M84 192 Q112 204 138 220" fill="none" stroke="#e7dfd0" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        <path d="M316 192 Q288 204 262 220" fill="none" stroke="#e7dfd0" stroke-width="3" opacity="0.35" stroke-linecap="round" />

        <!-- Heavy Angry Supraorbital Brow Ridges -->
        <path d="M88 148 Q128 118 176 146 Q200 158 224 146 Q272 118 312 148 Q276 136 226 160 Q200 170 174 160 Q124 136 88 148 Z"
          fill="#4a3e33" opacity="0.72" />
        <path d="M104 134 Q146 116 184 142" fill="none" stroke="#f5efe4" stroke-width="3.5" opacity="0.45" stroke-linecap="round" />
        <path d="M296 134 Q254 116 216 142" fill="none" stroke="#f5efe4" stroke-width="3.5" opacity="0.45" stroke-linecap="round" />

        <!-- Cranial Sutures & Deep Cracks -->
        <path d="M142 54 L152 72 L144 88 L158 104 L149 124 L156 134" fill="none" stroke="#231a15" stroke-width="2.4" stroke-linecap="round" />
        <path d="M152 72 L170 80 L176 92" fill="none" stroke="#231a15" stroke-width="1.6" stroke-linecap="round" />
        <path d="M248 44 L238 64 L247 78 L234 96" fill="none" stroke="#231a15" stroke-width="2" stroke-linecap="round" />
        <path d="M294 116 L276 128 L280 140" fill="none" stroke="#231a15" stroke-width="2" stroke-linecap="round" />
        <path d="M90 124 L106 132 L102 146" fill="none" stroke="#231a15" stroke-width="1.8" stroke-linecap="round" />

        <!-- Chipped temple notch -->
        <path d="M74 114 L88 122 L76 132 Z" fill="#18120e" />

        <!-- Deep Eye Sockets -->
        <path d="M104 162 Q132 134 176 156 Q186 188 164 210 Q130 222 106 196 Q96 178 104 162 Z"
          fill="url(#socketAbyss)" stroke="#17100c" stroke-width="3.5" />
        <path d="M296 162 Q268 134 224 156 Q214 188 236 210 Q270 222 294 196 Q304 178 296 162 Z"
          fill="url(#socketAbyss)" stroke="#17100c" stroke-width="3.5" />

        <!-- Inner Orbital Rim Shadows -->
        <path d="M108 164 Q136 142 172 160" fill="none" stroke="#000000" stroke-width="5" opacity="0.65" />
        <path d="M292 164 Q264 142 228 160" fill="none" stroke="#000000" stroke-width="5" opacity="0.65" />

        <!-- Glowing Fiery Abyssal Eyes -->
        <g id="skull-eyes" filter="url(#eyeFlare)">
          <circle cx="142" cy="179" r="24" fill="url(#eyeEmber)" />
          <ellipse cx="142" cy="179" rx="5.5" ry="11" fill="#ffffff" />
          <circle cx="258" cy="179" r="24" fill="url(#eyeEmber)" />
          <ellipse cx="258" cy="179" rx="5.5" ry="11" fill="#ffffff" />
        </g>

        <!-- Anatomical Piriform Nasal Cavity + Septum & Turbinates -->
        <path d="M200 184 C190 198, 174 224, 180 242 Q190 250 198 242 L200 228 L202 242 Q210 250 220 242 C226 224, 210 198, 200 184 Z"
          fill="#070203" stroke="#1b120e" stroke-width="2.5" />
        <!-- Nasal Septum & inner bone ridges -->
        <path d="M200 188 L200 236" stroke="#635547" stroke-width="3" stroke-linecap="round" />
        <path d="M188 218 Q193 224 196 232" fill="none" stroke="#3b3027" stroke-width="2" />
        <path d="M212 218 Q207 224 204 232" fill="none" stroke="#3b3027" stroke-width="2" />

        <!-- Maxilla Alveolar Ridges (Vertical bone contours above tooth roots) -->
        <path d="M148 258 L146 276 M162 256 L161 278 M177 254 L177 280 M192 254 L192 281 M208 254 L208 281 M223 254 L223 280 M238 256 L239 278 M252 258 L254 276"
          stroke="#4b3f33" stroke-width="2.2" opacity="0.65" stroke-linecap="round" />

        <!-- Upper Gum Shadow -->
        <path d="M130 278 Q200 296 270 278 L270 288 Q200 306 130 288 Z" fill="#1c0a09" />

        <!-- Upper Anatomical Teeth + Long Jagged Fangs -->
        <path d="M132 276 L136 306 Q141 311 145 304 L147 280 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M146 279 L149 312 Q154 318 158 310 L160 282 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <!-- Upper Left Fang -->
        <path d="M159 282 L164 334 Q167 340 170 332 L174 284 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2.2" />
        <!-- Upper Incisors -->
        <path d="M173 284 L175 316 Q180 320 184 316 L186 286 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M185 286 L187 320 Q193 324 198 320 L199 287 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M201 287 L202 320 Q207 324 213 320 L215 286 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M214 286 L216 316 Q220 320 225 316 L227 284 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <!-- Upper Right Fang -->
        <path d="M226 284 L230 332 Q233 340 236 334 L241 282 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2.2" />
        <path d="M240 282 L242 310 Q246 318 251 312 L254 279 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />
        <path d="M253 280 L255 304 Q259 311 264 306 L268 276 Z" fill="url(#toothGrad)" stroke="#1a110d" stroke-width="2" />

        <!-- Subtle dried blood smears near upper fangs -->
        <path d="M164 318 Q166 330 168 336" stroke="#991b1b" stroke-width="3" opacity="0.7" stroke-linecap="round" />
        <path d="M235 318 Q233 330 232 336" stroke="#991b1b" stroke-width="3" opacity="0.7" stroke-linecap="round" />
      </g>
    </svg>
  </div>`;
}

function generateCracks(cx: number, cy: number, maxR: number): CrackLine[] {
  const cracks: CrackLine[] = [];
  const branches = 11;
  for (let i = 0; i < branches; i++) {
    const baseAngle = (i / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const pts: Array<{ x: number; y: number }> = [{ x: cx, y: cy }];
    let r = 24;
    let angle = baseAngle;
    while (r < maxR) {
      r += 28 + Math.random() * 54;
      angle += (Math.random() - 0.5) * 0.25;
      pts.push({
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
      });
    }
    cracks.push({ points: pts, width: 1 + Math.random() * 2 });
  }
  return cracks;
}

export function startDetailedSkullScreamer(params: {
  stageEl: HTMLElement;
  mediaContainer: HTMLElement;
  sfx: BuiltinSfx;
  volume: number;
}): () => void {
  const { stageEl, mediaContainer, sfx, volume } = params;

  // Canvas behind & over for speed-lines, crimson sparks, and lens-crack shockwave
  const canvas = document.createElement("canvas");
  canvas.className = "screamer-vfx-canvas";
  stageEl.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let rafId = 0;
  let stopped = false;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    canvas.remove();
  };

  mediaContainer.innerHTML = buildAnatomicalSkullMarkup();

  const skullSvg = document.getElementById("skull-svg") as SVGElement | null;
  const jawGroup = document.getElementById("skull-jaw") as SVGGElement | null;
  const eyesGroup = document.getElementById("skull-eyes") as SVGGElement | null;

  if (sfx !== "none") {
    playBuiltinSfx(sfx, volume);
  }

  const start = performance.now();
  const snapAtMs = 450; // Matches sfx.ts bite snap timing (0.45s)!
  const snapEndMs = 520;
  let impactTriggered = false;
  let impactFlashAlpha = 0;
  let cracks: CrackLine[] = [];
  const particles: Particle[] = [];

  const spawnBurst = (cx: number, cy: number) => {
    for (let i = 0; i < 65; i++) {
      const ang = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 18;
      const isBone = i % 3 === 0;
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        size: isBone ? 2 + Math.random() * 4 : 2 + Math.random() * 6,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.025,
        color: isBone ? "#e7dfd0" : "#ef4444",
      });
    }
  };

  const frame = (now: number) => {
    if (stopped || !document.body.contains(canvas)) {
      stop();
      return;
    }

    const t = now - start;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    if (ctx) {
      ctx.clearRect(0, 0, w, h);

      // Speed lines during lunge (0 -> 450ms)
      if (t < snapAtMs) {
        const progress = t / snapAtMs;
        ctx.save();
        ctx.strokeStyle = `rgba(220, 38, 38, ${0.15 + progress * 0.45})`;
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2 + progress * 0.4;
          const r1 = 80 + ((t * 0.8 + i * 47) % (Math.max(w, h) * 0.5));
          const r2 = r1 + 60 + progress * 120;
          ctx.lineWidth = 1.5 + progress * 2.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Skull lunge, jaw unhinge, and SNAP!
    let scale = 1.38;
    let jawY = 0;
    let jawRot = 0;
    let shakeX = 0;
    let shakeY = 0;
    let shakeRot = 0;
    let chroma = 0;

    if (t < snapAtMs) {
      const p = t / snapAtMs;
      const easeIn = Math.pow(p, 1.85);
      scale = 0.14 + easeIn * 1.18;
      // Jaw drops wide open as skull lunges!
      const openCurve = Math.sin(Math.min(1, p * 1.1) * (Math.PI * 0.5));
      jawY = openCurve * 62;
      jawRot = openCurve * 7;
      shakeX = (Math.random() - 0.5) * 4 * p;
      shakeY = (Math.random() - 0.5) * 4 * p;
    } else if (t < snapEndMs) {
      // Violent jaw snap shut!
      const sp = (t - snapAtMs) / (snapEndMs - snapAtMs);
      scale = 1.32 + sp * 0.18;
      jawY = 62 * (1 - sp) - 8 * sp;
      jawRot = 7 * (1 - sp);
      chroma = 10;

      if (!impactTriggered) {
        impactTriggered = true;
        impactFlashAlpha = 0.92;
        cracks = generateCracks(cx, cy, Math.hypot(w, h) * 0.55);
        spawnBurst(cx, cy);
      }
    } else {
      const after = t - snapEndMs;
      const decay = Math.exp(-after / 420);
      scale = 1.38 + Math.sin(after * 0.045) * 0.03 * decay;
      jawY = -4 + Math.sin(after * 0.06) * 2 * decay;
      shakeX = (Math.random() - 0.5) * 32 * decay;
      shakeY = (Math.random() - 0.5) * 28 * decay;
      shakeRot = (Math.random() - 0.5) * 4 * decay;
      chroma = 12 * decay;
    }

    if (skullSvg) {
      const opacity = Math.min(1, 0.25 + t / 180);
      const rgbShadow =
        chroma > 0.5
          ? `drop-shadow(${chroma.toFixed(1)}px 0 0 rgba(255,0,55,0.75)) drop-shadow(-${chroma.toFixed(1)}px 0 0 rgba(0,220,255,0.45)) drop-shadow(0 0 38px rgba(220,38,38,0.95))`
          : `drop-shadow(0 0 38px rgba(220,38,38,0.95))`;
      skullSvg.style.opacity = String(opacity);
      skullSvg.style.filter = rgbShadow;
      skullSvg.style.transform = `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px) rotate(${shakeRot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }

    if (jawGroup) {
      jawGroup.setAttribute(
        "transform",
        `translate(0, ${jawY.toFixed(1)}) rotate(${jawRot.toFixed(2)} 200 265)`
      );
    }

    if (eyesGroup) {
      const pulse = 0.92 + Math.sin(t * 0.025) * 0.14;
      eyesGroup.setAttribute("opacity", String(Math.min(1, pulse)));
    }

    // Draw impact cracks, flash, and sparks on canvas
    if (ctx && impactTriggered) {
      if (cracks.length > 0) {
        const crackAlpha = Math.max(0.18, 0.85 - (t - snapAtMs) / 2200);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 235, 235, ${crackAlpha})`;
        for (const c of cracks) {
          ctx.lineWidth = c.width;
          ctx.beginPath();
          ctx.moveTo(c.points[0].x, c.points[0].y);
          for (let i = 1; i < c.points.length; i++) {
            ctx.lineTo(c.points[i].x, c.points[i].y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        pt.alpha -= pt.decay;
        if (pt.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (impactFlashAlpha > 0.01) {
        ctx.fillStyle = `rgba(220, 38, 38, ${impactFlashAlpha})`;
        ctx.fillRect(0, 0, w, h);
        impactFlashAlpha *= 0.84;
      }
    }

    if (!stopped) {
      rafId = requestAnimationFrame(frame);
    }
  };

  rafId = requestAnimationFrame(frame);
  return stop;
}

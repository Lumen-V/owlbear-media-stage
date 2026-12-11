import { BuiltinSfx } from "./types";

/**
 * Synthesizes dramatic Web Audio sound effects so jumpscares and stings
 * work out-of-the-box without requiring external audio files.
 */
export function playBuiltinSfx(sfx: BuiltinSfx, volumePercent: number): void {
  if (sfx === "none") return;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = Math.max(0.05, Math.min(1, volumePercent / 100));
  master.connect(ctx.destination);

  const now = ctx.currentTime;

  if (sfx === "bite") {
    // 1) Eerie lunge whoosh (0s -> 0.45s)
    const lungeLen = Math.floor(ctx.sampleRate * 0.48);
    const lungeBuf = ctx.createBuffer(1, lungeLen, ctx.sampleRate);
    const lungeData = lungeBuf.getChannelData(0);
    for (let i = 0; i < lungeLen; i++) {
      const env = Math.pow(i / lungeLen, 1.8);
      lungeData[i] = (Math.random() * 2 - 1) * env;
    }
    const lungeNoise = ctx.createBufferSource();
    lungeNoise.buffer = lungeBuf;
    const lungeFilter = ctx.createBiquadFilter();
    lungeFilter.type = "bandpass";
    lungeFilter.frequency.setValueAtTime(220, now);
    lungeFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.45);
    const lungeGain = ctx.createGain();
    lungeGain.gain.setValueAtTime(0.45, now);
    lungeNoise.connect(lungeFilter).connect(lungeGain).connect(master);
    lungeNoise.start(now);

    // 2) HARD JAW SNAP / BITE CRUNCH at 0.45s
    const snapTime = now + 0.45;

    // Sharp tooth-click transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "triangle";
    clickOsc.frequency.setValueAtTime(1950, snapTime);
    clickOsc.frequency.exponentialRampToValueAtTime(160, snapTime + 0.065);
    clickGain.gain.setValueAtTime(1.0, snapTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, snapTime + 0.08);
    clickOsc.connect(clickGain).connect(master);
    clickOsc.start(snapTime);
    clickOsc.stop(snapTime + 0.09);

    // Heavy sub-bass jaw slam
    const slamOsc = ctx.createOscillator();
    const slamGain = ctx.createGain();
    slamOsc.type = "sine";
    slamOsc.frequency.setValueAtTime(175, snapTime);
    slamOsc.frequency.exponentialRampToValueAtTime(36, snapTime + 0.28);
    slamGain.gain.setValueAtTime(1.0, snapTime);
    slamGain.gain.exponentialRampToValueAtTime(0.001, snapTime + 0.32);
    slamOsc.connect(slamGain).connect(master);
    slamOsc.start(snapTime);
    slamOsc.stop(snapTime + 0.34);

    // Crisp bone-crack noise burst
    const crackLen = Math.floor(ctx.sampleRate * 0.22);
    const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
    const crackData = crackBuf.getChannelData(0);
    for (let i = 0; i < crackLen; i++) {
      crackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
    }
    const crackNoise = ctx.createBufferSource();
    crackNoise.buffer = crackBuf;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = "highpass";
    crackFilter.frequency.setValueAtTime(900, snapTime);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(1.0, snapTime);
    crackNoise.connect(crackFilter).connect(crackGain).connect(master);
    crackNoise.start(snapTime);
  } else if (sfx === "screech") {
    // Sub-bass impact + dissonant screeching sawtooth + filtered noise burst
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.9);
    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    sub.connect(subGain).connect(master);
    sub.start(now);
    sub.stop(now + 1.15);

    const freqs = [587, 622, 830, 1244];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.72, now + 1.4);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 1.5);
    }

    // White noise burst
    const bufferSize = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.55, now);
    noise.connect(filter).connect(nGain).connect(master);
    noise.start(now);
  } else if (sfx === "heartbeat") {
    // Double-thump heartbeat repeated 3 times
    for (let beat = 0; beat < 3; beat++) {
      const offset = beat * 0.9;
      for (const subOffset of [0, 0.22]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        const t = now + offset + subOffset;
        osc.frequency.setValueAtTime(68, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.18);
        g.gain.setValueAtTime(subOffset === 0 ? 0.9 : 0.6, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g).connect(master);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    }
  } else if (sfx === "gong") {
    const partials = [110, 165, 224, 312, 445];
    partials.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.45 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 3.3);
    });
  }
}

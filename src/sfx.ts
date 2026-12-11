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

  if (sfx === "screech") {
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

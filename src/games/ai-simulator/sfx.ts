let muted = false;
const listeners = new Set<() => void>();

export function isMuted(): boolean {
  return muted;
}

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleMuted(): void {
  muted = !muted;
  listeners.forEach((listener) => listener());
}

function tone(freq: number, at: number, dur: number, gain: number) {
  const ctx = context();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

let ctx: AudioContext | null = null;

function context(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

export function blip(kind: "tap" | "open" | "lock" | "run" | "record" = "tap"): void {
  if (muted) return;
  try {
    const audio = context();
    if (audio.state === "suspended") void audio.resume();
    const t = audio.currentTime;
    if (kind === "lock") {
      tone(180, t, 0.12, 0.04);
      return;
    }
    if (kind === "open") {
      tone(523, t, 0.08, 0.05);
      tone(784, t + 0.07, 0.12, 0.05);
      return;
    }
    if (kind === "record") {
      tone(523, t, 0.08, 0.05);
      tone(659, t + 0.08, 0.08, 0.05);
      tone(784, t + 0.16, 0.16, 0.06);
      return;
    }
    if (kind === "run") {
      tone(392, t, 0.08, 0.05);
      tone(523, t + 0.09, 0.08, 0.05);
      tone(659, t + 0.18, 0.14, 0.06);
      return;
    }
    tone(660, t, 0.05, 0.035);
  } catch {
    /* audio is optional */
  }
}

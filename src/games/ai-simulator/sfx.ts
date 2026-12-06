/**
 * Game audio, all synthesized at runtime with WebAudio (no sound files).
 * - Layered SFX: filtered noise + resonant tones + a sharp transient, never raw beeps.
 * - A short synthwave loop (A minor, 96 BPM) with a ducked pad, bass, arp and drums.
 * Browsers only allow sound after a user gesture, so nothing plays until the
 * first tap or key press (see armAudio / unlockAudio).
 */
const MUTE_KEY = "nb-muted";

let muted = readMuted();
const listeners = new Set<() => void>();

function readMuted(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleMuted(): void {
  muted = !muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* private mode */
  }
  if (bus) {
    const t = bus.ctx.currentTime;
    bus.master.gain.cancelScheduledValues(t);
    bus.master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.05);
  }
  if (muted) stopMusic();
  else if (unlocked) startMusic();
  listeners.forEach((listener) => listener());
}

type Bus = {
  ctx: AudioContext;
  master: GainNode;
  sfx: GainNode;
  music: GainNode;
  duck: GainNode;
  echo: GainNode;
  noise: AudioBuffer;
};

let bus: Bus | null = null;
let unlocked = false;

function audioBus(): Bus | null {
  if (bus) return bus;
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  comp.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(comp);
  const sfx = ctx.createGain();
  sfx.gain.value = 0.9;
  sfx.connect(master);
  const music = ctx.createGain();
  music.gain.value = 0.32;
  music.connect(master);
  const duck = ctx.createGain();
  duck.connect(music);
  // a dotted-eighth echo for the arp and chimes
  const echo = ctx.createGain();
  const delay = ctx.createDelay(1);
  delay.delayTime.value = (60 / BPM) * 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.32;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2400;
  echo.connect(delay);
  delay.connect(tone);
  tone.connect(feedback);
  feedback.connect(delay);
  tone.connect(music);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  bus = { ctx, master, sfx, music, duck, echo, noise };
  document.addEventListener("visibilitychange", () => {
    if (!bus) return;
    if (document.hidden) void bus.ctx.suspend();
    else if (unlocked) wake(bus.ctx);
  });
  return bus;
}

/** resume() rejects when the device has no audio output; sound must never throw. */
function wake(ctx: AudioContext): void {
  ctx.resume().catch(() => undefined);
}

/** True once the player has tapped and audio is allowed to run. */
export function audioUnlocked(): boolean {
  return unlocked;
}

/** Call from inside a tap / key handler. Starts the music loop. */
export function unlockAudio(): void {
  const b = audioBus();
  if (!b) return;
  if (b.ctx.state === "suspended") wake(b.ctx);
  if (!unlocked) {
    unlocked = true;
    // iOS needs a sound started inside the gesture to open the output.
    const silent = b.ctx.createBufferSource();
    silent.buffer = b.ctx.createBuffer(1, 1, b.ctx.sampleRate);
    silent.connect(b.master);
    silent.start();
  }
  if (!muted) startMusic();
}

let armed = false;
/** Wait for the first tap or key press anywhere, then unlock audio. */
export function armAudio(): void {
  if (armed || typeof window === "undefined") return;
  armed = true;
  const once = () => {
    unlockAudio();
    window.removeEventListener("pointerdown", once, true);
    window.removeEventListener("keydown", once, true);
  };
  window.addEventListener("pointerdown", once, true);
  window.addEventListener("keydown", once, true);
}

// ---------------------------------------------------------------- building blocks
function env(g: GainNode, at: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
}

function osc(
  b: Bus,
  out: AudioNode,
  type: OscillatorType,
  freq: number,
  at: number,
  peak: number,
  attack: number,
  decay: number,
  glideTo?: number,
  detune = 0,
) {
  const o = b.ctx.createOscillator();
  const g = b.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + attack + decay);
  o.detune.value = detune;
  env(g, at, peak, attack, decay);
  o.connect(g);
  g.connect(out);
  o.start(at);
  o.stop(at + attack + decay + 0.05);
}

function noise(
  b: Bus,
  out: AudioNode,
  at: number,
  peak: number,
  attack: number,
  decay: number,
  filter: BiquadFilterType,
  f0: number,
  f1?: number,
  q = 1,
) {
  const src = b.ctx.createBufferSource();
  src.buffer = b.noise;
  src.loop = true;
  const f = b.ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, at);
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, at + attack + decay);
  const g = b.ctx.createGain();
  env(g, at, peak, attack, decay);
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(at, Math.random() * 0.5);
  src.stop(at + attack + decay + 0.05);
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// ---------------------------------------------------------------- sound effects
export type SoundKind =
  | "tap"
  | "type"
  | "whoosh"
  | "impact"
  | "boom"
  | "success"
  | "fail"
  | "spark"
  | "tick"
  | "open"
  | "lock"
  | "run"
  | "record"
  | "zap"
  | "shatter"
  | "engine"
  | "rotor"
  | "alarm";

let lastType = 0;

export function play(kind: SoundKind): void {
  if (muted || !unlocked) return;
  const b = audioBus();
  if (!b) return;
  try {
    if (b.ctx.state === "suspended") wake(b.ctx);
    const t = b.ctx.currentTime + 0.005;
    const out = b.sfx;
    switch (kind) {
      case "type": {
        if (t - lastType < 0.04) return;
        lastType = t;
        noise(b, out, t, 0.09, 0.001, 0.025, "bandpass", 2600 + Math.random() * 1600, undefined, 3);
        osc(b, out, "square", 1800 + Math.random() * 400, t, 0.012, 0.001, 0.02);
        return;
      }
      case "tap":
        noise(b, out, t, 0.06, 0.001, 0.03, "highpass", 3000);
        osc(b, out, "triangle", 880, t, 0.05, 0.002, 0.07, 660);
        return;
      case "tick":
        osc(b, out, "sine", 1320, t, 0.04, 0.001, 0.05);
        noise(b, out, t, 0.03, 0.001, 0.015, "highpass", 6000);
        return;
      case "spark":
        noise(b, out, t, 0.08, 0.001, 0.12, "bandpass", 5000, 9000, 6);
        osc(b, out, "sine", 2400, t, 0.03, 0.001, 0.1, 3600);
        return;
      case "whoosh":
        noise(b, out, t, 0.22, 0.12, 0.3, "bandpass", 400, 3200, 1.4);
        return;
      case "impact":
        osc(b, out, "sine", 140, t, 0.5, 0.002, 0.22, 48);
        noise(b, out, t, 0.25, 0.001, 0.12, "lowpass", 1800, 300);
        noise(b, out, t, 0.12, 0.001, 0.02, "highpass", 4000);
        duckMusic(t, 0.25);
        return;
      case "boom":
        osc(b, out, "sine", 110, t, 0.7, 0.003, 0.7, 34);
        osc(b, out, "sawtooth", 55, t, 0.08, 0.01, 0.6, 40);
        noise(b, out, t, 0.35, 0.002, 0.9, "lowpass", 2400, 120);
        [57, 64, 69, 72].forEach((n, i) =>
          osc(b, b.echo, "sawtooth", midi(n), t + 0.02 * i, 0.03, 0.02, 1.2, undefined, i * 4),
        );
        duckMusic(t, 0.6);
        return;
      case "success":
      case "record":
      case "run": {
        const notes = kind === "record" ? [69, 73, 76, 81, 85] : [69, 72, 76, 81];
        notes.forEach((n, i) => {
          osc(b, out, "square", midi(n), t + i * 0.07, 0.05, 0.004, 0.22);
          osc(b, b.echo, "triangle", midi(n + 12), t + i * 0.07, 0.04, 0.004, 0.3);
        });
        noise(b, out, t + 0.25, 0.08, 0.05, 0.5, "highpass", 7000);
        duckMusic(t, 0.5);
        return;
      }
      case "fail":
        osc(b, out, "sawtooth", 220, t, 0.09, 0.005, 0.18, 150);
        osc(b, out, "sawtooth", 165, t + 0.16, 0.09, 0.005, 0.32, 92);
        noise(b, out, t, 0.12, 0.002, 0.3, "lowpass", 900, 200);
        duckMusic(t, 0.4);
        return;
      case "zap":
        // beam / EMP hack pulse
        osc(b, out, "sawtooth", 1800, t, 0.09, 0.002, 0.25, 120);
        osc(b, out, "square", 900, t, 0.04, 0.002, 0.2, 60);
        noise(b, out, t, 0.08, 0.002, 0.2, "bandpass", 3000, 600, 4);
        return;
      case "shatter":
        // glass: a cloud of bright pings over a crack
        noise(b, out, t, 0.3, 0.001, 0.08, "highpass", 2500);
        for (let i = 0; i < 14; i++)
          osc(
            b,
            out,
            "sine",
            2500 + Math.random() * 5000,
            t + Math.random() * 0.35,
            0.03,
            0.001,
            0.12 + Math.random() * 0.2,
          );
        return;
      case "engine":
        // passing engine whoosh with a rising then falling growl
        osc(b, out, "sawtooth", 70, t, 0.08, 0.3, 0.6, 140);
        noise(b, out, t, 0.25, 0.35, 0.5, "bandpass", 300, 2400, 1.2);
        return;
      case "rotor":
        // helicopter: low thumps ~11 per second for 2 s
        for (let i = 0; i < 22; i++) {
          const at = t + i * 0.09;
          const g = Math.min(1, i / 6, (22 - i) / 6);
          noise(b, out, at, 0.22 * g + 0.001, 0.005, 0.06, "lowpass", 420);
          osc(b, out, "sine", 60, at, 0.18 * g + 0.001, 0.003, 0.06);
        }
        return;
      case "alarm":
        [0, 0.28].forEach((d) => {
          osc(b, out, "square", 880, t + d, 0.04, 0.005, 0.12);
          osc(b, out, "square", 660, t + d + 0.14, 0.04, 0.005, 0.12);
        });
        return;
      case "open":
        osc(b, out, "triangle", 523, t, 0.06, 0.004, 0.08);
        osc(b, b.echo, "triangle", 784, t + 0.07, 0.06, 0.004, 0.14);
        return;
      case "lock":
        osc(b, out, "square", 180, t, 0.04, 0.002, 0.12, 120);
        noise(b, out, t, 0.05, 0.001, 0.05, "lowpass", 900);
        return;
    }
  } catch {
    /* audio is optional */
  }
}

/** Old name kept for existing callers. */
export function blip(kind: "tap" | "open" | "lock" | "run" | "record" = "tap"): void {
  play(kind);
}

// ---------------------------------------------------------------- music loop
const BPM = 96;
const STEP = 60 / BPM / 4; // 16th note
// A minor - F - C - G (i - VI - III - VII)
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
];
const ARP = [0, 1, 2, 1, 2, 0, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1];

let timer = 0;
let nextTime = 0;
let step = 0;

function duckMusic(at: number, depth: number) {
  if (!bus) return;
  const g = bus.duck.gain;
  g.cancelScheduledValues(at);
  g.setValueAtTime(1 - depth, at);
  g.linearRampToValueAtTime(1, at + 0.45);
}

function scheduleStep(b: Bus, s: number, at: number) {
  const bar = Math.floor(s / 16) % CHORDS.length;
  const chord = CHORDS[bar] ?? CHORDS[0]!;
  const i = s % 16;
  const out = b.duck;
  // kick on every beat, side-chain the pad
  if (i % 4 === 0) {
    osc(b, b.music, "sine", 120, at, 0.55, 0.002, 0.2, 42);
    const g = b.duck.gain;
    g.setValueAtTime(0.55, at);
    g.linearRampToValueAtTime(1, at + STEP * 3);
  }
  // snare on 2 and 4
  if (i === 4 || i === 12) {
    noise(b, b.music, at, 0.22, 0.001, 0.16, "bandpass", 1800, 900, 0.8);
    osc(b, b.music, "triangle", 200, at, 0.12, 0.001, 0.08, 150);
  }
  // closed hats on the off 8ths
  if (i % 2 === 1 || i % 4 === 2)
    noise(b, b.music, at, i % 4 === 2 ? 0.05 : 0.03, 0.001, 0.03, "highpass", 8000);
  // driving 8th bass
  if (i % 2 === 0) {
    const root = (chord[0] ?? 57) - 24;
    const f = b.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(900, at);
    f.frequency.exponentialRampToValueAtTime(220, at + STEP * 1.8);
    f.connect(out);
    osc(b, f, "sawtooth", midi(i % 8 === 6 ? root + 12 : root), at, 0.16, 0.004, STEP * 1.8);
  }
  // 16th arp into the echo
  const note = (chord[ARP[i] ?? 0] ?? 57) + 12;
  osc(b, out, "square", midi(note), at, 0.025, 0.003, STEP * 0.9);
  osc(b, b.echo, "square", midi(note), at, 0.018, 0.003, STEP * 0.9);
  // pad: one long swell per bar
  if (i === 0) {
    const f = b.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1100;
    f.connect(out);
    chord.forEach((n) => {
      osc(b, f, "sawtooth", midi(n), at, 0.035, 0.5, STEP * 15, undefined, -8);
      osc(b, f, "sawtooth", midi(n), at, 0.035, 0.5, STEP * 15, undefined, 8);
    });
  }
}

export function startMusic(): void {
  if (timer || muted || !unlocked) return;
  const b = audioBus();
  if (!b) return;
  nextTime = b.ctx.currentTime + 0.1;
  timer = window.setInterval(() => {
    if (!bus || bus.ctx.state !== "running") return;
    if (nextTime < bus.ctx.currentTime) nextTime = bus.ctx.currentTime + 0.05;
    while (nextTime < bus.ctx.currentTime + 0.2) {
      scheduleStep(bus, step, nextTime);
      step += 1;
      nextTime += STEP;
    }
  }, 40);
}

export function stopMusic(): void {
  if (!timer) return;
  window.clearInterval(timer);
  timer = 0;
}

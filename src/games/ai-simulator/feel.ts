/**
 * Game feel: one feedback() helper drives sound, phone vibration, screen shake
 * and pop-up effects together, scaled by tier (small / medium / heavy).
 * Stages (LiveStage) subscribe to the kicks and bursts.
 */
import { play, type SoundKind } from "./sfx.ts";

export type BurstKind = "sparks" | "dust" | "notes" | "glow" | "nodes" | "emp" | "gas";
/** cyan holograms = SuperChoice and good AI; red/magenta = the evil AI */
export type Mood = "good" | "evil";
/** Named places on a stage. Each stage maps them to points beside the hero. */
export type Spot = "holo" | "neon" | "water" | "title" | "edge";

export type StageEvent =
  | { type: "kick"; strength: number }
  | { type: "burst"; kind: BurstKind; spot: Spot; count: number }
  | { type: "mood"; mood: Mood; seconds: number }
  | { type: "flash"; strength: number };

const stages = new Set<(event: StageEvent) => void>();

export function subscribeStage(listener: (event: StageEvent) => void): () => void {
  stages.add(listener);
  return () => stages.delete(listener);
}

function emit(event: StageEvent) {
  stages.forEach((listener) => listener(event));
}

/** Screen shake: flips sign every frame and dies out over 7 frames. */
export function kick(strength = 1): void {
  emit({ type: "kick", strength });
}

/** Turn the floating HUD holograms red for a while (warnings, virus, fail). */
export function mood(next: Mood, seconds = 3): void {
  emit({ type: "mood", mood: next, seconds });
}

/** White impact flash (never drawn over SuperChoice). */
export function flash(strength = 1): void {
  emit({ type: "flash", strength });
}

export function burst(kind: BurstKind, spot: Spot, count = 12): void {
  emit({ type: "burst", kind, spot, count });
}

const PATTERNS = {
  tap: 8,
  type: 4,
  impact: 28,
  success: [30, 50, 30, 50, 70],
  fail: [90, 60, 90],
  boom: [40, 30, 80],
} satisfies Record<string, number | number[]>;

/** navigator.vibrate where supported (Android Chrome). iPhone Safari ignores it. */
export function haptic(kind: keyof typeof PATTERNS): void {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator)
      navigator.vibrate(PATTERNS[kind]);
  } catch {
    /* not supported */
  }
}

export type Tier = "small" | "medium" | "heavy";

const TIERS: Record<Tier, { shake: number; count: number }> = {
  small: { shake: 0, count: 4 },
  medium: { shake: 0.7, count: 10 },
  heavy: { shake: 1.4, count: 20 },
};

/**
 * Proportional feedback: a small tap never outweighs a mission clear.
 */
export function feedback(
  tier: Tier,
  {
    sound,
    vibe,
    bursts = [],
  }: {
    sound?: SoundKind;
    vibe?: keyof typeof PATTERNS;
    bursts?: [BurstKind, Spot][];
  },
): void {
  const t = TIERS[tier];
  if (sound) play(sound);
  if (vibe) haptic(vibe);
  if (t.shake) kick(t.shake);
  if (tier === "heavy") flash(0.8);
  bursts.forEach(([kind, spot]) => burst(kind, spot, t.count));
}

let typed = 0;
/** Each key press in a prompt box: a soft key click and now and then a holo spark. */
export function typeFeel(): void {
  play("type");
  typed += 1;
  if (typed % 5 === 0) burst("sparks", "holo", 3);
  if (typed % 12 === 0) burst("nodes", "holo", 6);
}

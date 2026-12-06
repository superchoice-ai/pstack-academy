/**
 * Where things are in each existing picture, in 0..1 image coordinates.
 * `hero` boxes cover SuperChoice. Nothing is ever drawn inside them: the
 * effect canvas is clipped around them, so light, smoke and sparks stay
 * beside or behind him and never on his face or body.
 */
export type Box = [x0: number, x1: number, y0: number, y1: number];
export type Pt = [x: number, y: number];
export type Neon = { at: Pt; r: number; color: string };

export type StageSpec = {
  hero: Box[];
  /** push-in target (his face), so slow zooms close in on him */
  focus: Pt;
  /** water or glass that twinkles */
  glints: Box[];
  neons: Neon[];
  /** small blinking lights (crane tops, a helicopter) */
  blinks: Pt[];
  /** holo screens beside him where typing sparks pop */
  holo: Pt[];
  /** where the big title / sign bursts go */
  title: Pt[];
  /** motes colour mix */
  motes: string[];
};

const PINK = "#ff4f9a";
const CYAN = "#5ff3ff";
const GOLD = "#ffc46b";

const base = (spec: Partial<StageSpec> & Pick<StageSpec, "hero" | "focus">): StageSpec => ({
  glints: [],
  neons: [],
  blinks: [],
  holo: [],
  title: [],
  motes: [PINK, CYAN, GOLD],
  ...spec,
});

export const STAGES: Record<string, StageSpec> = {
  poster: base({
    hero: [
      [0.5, 0.72, 0.09, 0.33],
      [0.33, 0.89, 0.27, 1],
    ],
    focus: [0.6, 0.22],
    glints: [[0.0, 0.3, 0.62, 0.7]],
    neons: [
      { at: [0.28, 0.24], r: 0.16, color: PINK },
      { at: [0.94, 0.5], r: 0.08, color: PINK },
      { at: [0.2, 0.55], r: 0.07, color: CYAN },
    ],
    blinks: [
      [0.86, 0.12],
      [0.79, 0.21],
    ],
    holo: [
      [0.12, 0.4],
      [0.24, 0.33],
    ],
    title: [
      [0.24, 0.17],
      [0.3, 0.25],
      [0.94, 0.48],
    ],
  }),
  harbor: base({
    hero: [[0.35, 0.7, 0.14, 1]],
    focus: [0.51, 0.3],
    glints: [[0.0, 0.33, 0.58, 0.76]],
    neons: [
      { at: [0.78, 0.39], r: 0.11, color: PINK },
      { at: [0.88, 0.58], r: 0.12, color: CYAN },
      { at: [0.24, 0.45], r: 0.05, color: GOLD },
    ],
    blinks: [
      [0.17, 0.17],
      [0.27, 0.3],
      [0.05, 0.33],
      [0.1, 0.39],
    ],
    holo: [
      [0.84, 0.52],
      [0.9, 0.66],
      [0.31, 0.68],
      [0.76, 0.8],
    ],
    title: [
      [0.78, 0.39],
      [0.86, 0.6],
      [0.16, 0.25],
    ],
  }),
  market: base({
    hero: [[0.37, 0.66, 0.27, 1]],
    focus: [0.52, 0.38],
    neons: [{ at: [0.79, 0.34], r: 0.1, color: PINK }],
    holo: [
      [0.82, 0.55],
      [0.2, 0.5],
    ],
    title: [[0.79, 0.34]],
  }),
  downtown: base({
    hero: [[0.34, 0.6, 0.44, 1]],
    focus: [0.46, 0.55],
    holo: [
      [0.1, 0.4],
      [0.85, 0.4],
      [0.5, 0.25],
    ],
    title: [[0.5, 0.2]],
  }),
  factory: base({
    hero: [[0.42, 0.7, 0.38, 1]],
    focus: [0.53, 0.45],
    neons: [{ at: [0.6, 0.33], r: 0.07, color: CYAN }],
    holo: [
      [0.2, 0.6],
      [0.85, 0.55],
    ],
    title: [[0.6, 0.3]],
  }),
  plaza: base({
    hero: [[0.41, 0.67, 0.24, 1]],
    focus: [0.53, 0.32],
    neons: [{ at: [0.72, 0.54], r: 0.08, color: PINK }],
    holo: [
      [0.2, 0.25],
      [0.75, 0.3],
    ],
    title: [[0.72, 0.54]],
  }),
  tower: base({
    hero: [[0.44, 0.57, 0.02, 0.34]],
    focus: [0.5, 0.15],
    neons: [{ at: [0.7, 0.55], r: 0.1, color: CYAN }],
    blinks: [[0.62, 0.3]],
    holo: [
      [0.3, 0.5],
      [0.8, 0.7],
    ],
    title: [[0.7, 0.5]],
  }),
  mirage: base({
    hero: [[0.36, 0.66, 0.24, 1]],
    focus: [0.5, 0.33],
    neons: [{ at: [0.7, 0.46], r: 0.08, color: PINK }],
    holo: [
      [0.15, 0.3],
      [0.85, 0.3],
    ],
    title: [[0.7, 0.46]],
  }),
};

export function stageFor(art: string): StageSpec {
  return STAGES[art] ?? base({ hero: [[0.3, 0.7, 0, 1]], focus: [0.5, 0.4] });
}

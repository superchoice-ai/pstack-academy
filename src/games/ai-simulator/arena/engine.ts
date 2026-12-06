/**
 * Neon Bay 3D mockup: one Harbor Docks scene.
 * Look (from claude-animated-shorts): 2D character card in a low-poly 3D world,
 * near-black ink lines from depth jumps, sunset sky gradient, horizon-coloured fog,
 * smootherstep camera glides, slow push-ins, 7-frame flip-sign impact kicks.
 * Structure (from opengame): fixed-step simulation, one tuning `config`,
 * proportional feedback tiers with hit-stop, telegraphed hazards, input hygiene,
 * portrait FOV adaption, a debug hook with self-tests.
 * SuperChoice is a camera-facing card cut from the existing poster pixels
 * (alpha only). It is drawn last, unlit, without fog, ink or blur, so no effect
 * or light can ever cover him.
 */
import * as THREE from "three";

export const config = {
  speed: 5.2,
  pulseRadius: 5.2,
  pulseCooldown: 0.75,
  hitStop: 0.075,
  dronesToHack: 6,
  maxDrones: 3,
  uploadSeconds: 6,
  shield: 3,
  invuln: 1.2,
  step: 1 / 60,
};

export type ArenaEvent =
  | { type: "pulse" }
  | { type: "hack"; combo: number; points: number; x: number; y: number }
  | { type: "hit"; shield: number }
  | { type: "phase"; phase: Phase }
  | { type: "upload"; progress: number }
  | { type: "spawn" }
  | { type: "win"; score: number; seconds: number; hits: number };

export type Phase = "brief" | "hack" | "upload" | "win";

type Drone = {
  g: THREE.Group;
  beam: THREE.Mesh;
  ring: THREE.Mesh;
  angle: number;
  radius: number;
  spin: number;
  t: number;
  dead: number; // >0 while falling
  gasAt: number;
};
type Puff = { m: THREE.Mesh; t: number; x: number; z: number };
type Spark = { v: THREE.Vector3; p: THREE.Vector3; life: number; age: number; c: THREE.Color };

const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const BOUNDS = { x: 9, z0: -11, z1: 9 };
const TERMINAL = new THREE.Vector3(0, 0, -8);

export class HarborArena {
  readonly renderer: THREE.WebGLRenderer;
  private world = new THREE.Scene();
  private heroScene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  private rt: THREE.WebGLRenderTarget;
  private post: THREE.ShaderMaterial;
  private postScene = new THREE.Scene();
  private postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private hero!: THREE.Mesh;
  private heroShadow!: THREE.Mesh;
  private disc!: THREE.Mesh;
  private pulseRing!: THREE.Mesh;
  private terminalRing!: THREE.Mesh;
  private terminalHolo!: THREE.Mesh;
  private drones: Drone[] = [];
  private puffs: Puff[] = [];
  private sparks: Spark[] = [];
  private sparkGeo = new THREE.BufferGeometry();
  private sparkPos = new Float32Array(600 * 3);
  private sparkCol = new Float32Array(600 * 3);
  private player = new THREE.Vector3(0, 0, 6);
  private vel = new THREE.Vector3();
  private camPos = new THREE.Vector3(0, 9, 18);
  private camLook = new THREE.Vector3(0, 1, 0);
  private keys = new Set<string>();
  joy = { x: 0, y: 0 };
  phase: Phase = "brief";
  score = 0;
  combo = 1;
  hacked = 0;
  hits = 0;
  shield = config.shield;
  progress = 0;
  private lastHack = -10;
  private pulseT = 10;
  private cooldown = 0;
  private invuln = 0;
  private stop = 0;
  private kickFrame = -100;
  private kickStrength = 0;
  private frame = 0;
  private flash = 0;
  private time = 0;
  private phaseTime = 0;
  private acc = 0;
  private last = 0;
  private raf = 0;
  private spawnIn = 0.5;
  private walk = 0;
  fps = 0;
  private fpsFrames = 0;
  private fpsT = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private emit: (e: ArenaEvent) => void,
    heroUrl: string,
  ) {
    const mobile = matchMedia("(pointer: coarse)").matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.autoClear = false;
    const depth = new THREE.DepthTexture(4, 4);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { depthTexture: depth, type: THREE.HalfFloatType });
    this.post = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: this.rt.texture },
        tDepth: { value: depth },
        uTexel: { value: new THREE.Vector2(1, 1) },
        uNear: { value: 0.1 },
        uFar: { value: 400 },
        uFlash: { value: 0 },
        uBlur: { value: 0 },
        uInk: { value: 1.6 },
      },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
    this.buildWorld();
    this.buildHero(heroUrl);
    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKey);
    window.addEventListener("blur", this.clearKeys);
    document.addEventListener("visibilitychange", this.clearKeys);
    (window as unknown as { __nbArena?: unknown }).__nbArena = this;
  }

  // ------------------------------------------------------------------ world
  private buildWorld() {
    const w = this.world;
    const horizon = new THREE.Color("#f08a7a");
    w.fog = new THREE.Fog(horizon, 34, 170);
    // sky gradient dome with a low sun
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(200, 24, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader:
          "varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `varying vec3 vP;
          void main(){
            float h = clamp(vP.y, -0.1, 1.0);
            vec3 top = vec3(0.10,0.05,0.25), mid = vec3(0.55,0.16,0.45), hor = vec3(1.0,0.55,0.42);
            vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h));
            c = mix(c, top, smoothstep(0.22, 0.75, h));
            vec3 sunDir = normalize(vec3(0.15, 0.06, -1.0));
            float s = max(dot(normalize(vP), sunDir), 0.0);
            c += vec3(1.0,0.75,0.4) * (smoothstep(0.995, 0.998, s) * 1.2 + pow(s, 40.0) * 0.5);
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    );
    sky.renderOrder = -1;
    w.add(sky);
    w.add(new THREE.HemisphereLight("#ffb3a0", "#3a1d5c", 1.1));
    const sun = new THREE.DirectionalLight("#ffc08a", 1.6);
    sun.position.set(4, 6, -10);
    w.add(sun);

    const lam = (c: string, e = "#000000") =>
      new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true });
    // water
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), lam("#4a2f7a", "#2a1240"));
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.8;
    w.add(water);
    // dock with painted planks
    const planks = document.createElement("canvas");
    planks.width = 256;
    planks.height = 256;
    const p = planks.getContext("2d");
    if (p) {
      p.fillStyle = "#8a5a44";
      p.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) {
        p.fillStyle = i % 2 ? "#7c5040" : "#93614a";
        p.fillRect(0, i * 32 + 2, 256, 28);
        p.fillStyle = "#2a1a1a";
        p.fillRect(0, i * 32, 256, 2);
      }
    }
    const tex = new THREE.CanvasTexture(planks);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 6);
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.6, 26),
      new THREE.MeshLambertMaterial({ map: tex }),
    );
    dock.position.set(0, -0.3, -1);
    w.add(dock);
    // containers
    const cols = ["#2f8f9d", "#d9733f", "#b1457a", "#5866c8", "#d9b34a"];
    [
      [-8, -6, 0],
      [-8, -2, 1],
      [-6.4, -6, 2],
      [8, 2, 3],
      [8, -3, 4],
      [7.8, -3, 0, 1],
    ].forEach(([x, z, c, up], i) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 1.5), lam(cols[c ?? 0] ?? "#888"));
      box.position.set(x ?? 0, 0.7 + (up ? 1.4 : 0), z ?? 0);
      box.rotation.y = (i % 2) * 0.08;
      w.add(box);
    });
    // bollards
    for (let i = -4; i <= 4; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.5, 6), lam("#2a2030"));
      b.position.set(i * 2.4, 0.25, 11.6);
      w.add(b);
    }
    // cranes over the water
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const m = lam("#c2553f");
      const leg = new THREE.BoxGeometry(0.4, 9, 0.4);
      [-1, 1].forEach((s) => {
        const l = new THREE.Mesh(leg, m);
        l.position.set(s * 1.2, 4.5, 0);
        g.add(l);
      });
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 9), m);
      arm.position.set(0, 9, 2.5);
      g.add(arm);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 1.6), lam("#d8d0c0"));
      cab.position.set(0, 8.2, 0);
      g.add(cab);
      g.position.set(-28 + i * 9, -0.8, -34 - (i % 2) * 6);
      g.rotation.y = 0.3 - i * 0.15;
      w.add(g);
    }
    // skyline with lit windows
    const win = document.createElement("canvas");
    win.width = 64;
    win.height = 128;
    const wc = win.getContext("2d");
    if (wc) {
      wc.fillStyle = "#1b1030";
      wc.fillRect(0, 0, 64, 128);
      for (let y = 4; y < 128; y += 8)
        for (let x = 4; x < 64; x += 8) {
          if (Math.random() < 0.45) continue;
          wc.fillStyle = Math.random() < 0.3 ? "#5ff3ff" : "#ffc46b";
          wc.fillRect(x, y, 4, 4);
        }
    }
    const wtex = new THREE.CanvasTexture(win);
    wtex.colorSpace = THREE.SRGBColorSpace;
    for (let i = 0; i < 26; i++) {
      const h = 10 + Math.random() * 30;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(5 + Math.random() * 4, h, 5),
        new THREE.MeshLambertMaterial({
          color: "#3a2758",
          emissive: "#ffffff",
          emissiveMap: wtex,
          emissiveIntensity: 0.8,
        }),
      );
      b.position.set(-70 + i * 5.6, h / 2 - 0.8, -70 - Math.random() * 20);
      w.add(b);
    }
    // palms
    for (const [x, z] of [
      [-10, 6],
      [10, 7],
      [-10.5, -9],
      [10.4, -8],
    ] as const) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 5, 5), lam("#5a3a2a"));
      trunk.position.y = 2.5;
      trunk.rotation.z = 0.12;
      g.add(trunk);
      for (let k = 0; k < 6; k++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 4), lam("#1f5a4a"));
        leaf.position.set(Math.cos(k) * 1.1 + 0.3, 4.9, Math.sin(k) * 1.1);
        leaf.rotation.set(Math.sin(k) * 1.3, 0, -Math.cos(k) * 1.3);
        g.add(leaf);
      }
      g.position.set(x, 0, z);
      w.add(g);
    }
    // neon sign
    const sign = document.createElement("canvas");
    sign.width = 512;
    sign.height = 128;
    const sc = sign.getContext("2d");
    if (sc) {
      sc.fillStyle = "#14081e";
      sc.fillRect(0, 0, 512, 128);
      sc.strokeStyle = "#ff4f9a";
      sc.lineWidth = 6;
      sc.strokeRect(8, 8, 496, 112);
      sc.font = "bold 64px sans-serif";
      sc.textAlign = "center";
      sc.fillStyle = "#ffd1ea";
      sc.shadowColor = "#ff4f9a";
      sc.shadowBlur = 18;
      sc.fillText("HARBOR DOCKS", 256, 86);
    }
    const stex = new THREE.CanvasTexture(sign);
    stex.colorSpace = THREE.SRGBColorSpace;
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 1.5, 0.2), [
      lam("#14081e"),
      lam("#14081e"),
      lam("#14081e"),
      lam("#14081e"),
      new THREE.MeshBasicMaterial({ map: stex, fog: false }),
      lam("#14081e"),
    ]);
    signMesh.position.set(6, 4.2, -10.5);
    w.add(signMesh);
    // terminal
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.8), lam("#262040", "#120830"));
    ped.position.copy(TERMINAL).setY(0.55);
    w.add(ped);
    this.terminalHolo = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.3),
      new THREE.MeshBasicMaterial({
        color: "#5ff3ff",
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.terminalHolo.position.copy(TERMINAL).setY(1.9);
    w.add(this.terminalHolo);
    this.terminalRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.6, 40),
      new THREE.MeshBasicMaterial({
        color: "#5ff3ff",
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.terminalRing.rotation.x = -Math.PI / 2;
    this.terminalRing.position.copy(TERMINAL).setY(0.03);
    w.add(this.terminalRing);
    // pulse ring
    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1, 48),
      new THREE.MeshBasicMaterial({
        color: "#5ff3ff",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    w.add(this.pulseRing);
    // sparks
    this.sparkGeo.setAttribute("position", new THREE.BufferAttribute(this.sparkPos, 3));
    this.sparkGeo.setAttribute("color", new THREE.BufferAttribute(this.sparkCol, 3));
    const pts = new THREE.Points(
      this.sparkGeo,
      new THREE.PointsMaterial({
        size: 0.16,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    pts.frustumCulled = false;
    w.add(pts);
  }

  private buildHero(url: string) {
    // hover disc + contact shadow live in the world, under him
    this.heroShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.75, 24),
      new THREE.MeshBasicMaterial({
        color: "#000000",
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    );
    this.heroShadow.rotation.x = -Math.PI / 2;
    this.world.add(this.heroShadow);
    this.disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.7, 0.12, 20),
      new THREE.MeshBasicMaterial({ color: "#5ff3ff", transparent: true, opacity: 0.85 }),
    );
    this.world.add(this.disc);
    const tex = new THREE.TextureLoader().load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const h = 2.3;
    const geo = new THREE.PlaneGeometry((h * 540) / 1052, h);
    geo.translate(0, h / 2, 0);
    // unlit, no fog, no tone mapping: his pixels are shown as they are
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    this.hero = new THREE.Mesh(geo, mat);
    this.heroScene.add(this.hero);
  }

  // ------------------------------------------------------------------ input
  private onKey = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (e.type === "keydown") {
      if ((e.target as HTMLElement | null)?.tagName === "INPUT") return;
      if (k === " " || k === "enter") {
        e.preventDefault();
        this.firePulse();
        return;
      }
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
      this.keys.add(k);
      // opposing keys cancel each other
      const opposite: Record<string, string[]> = {
        a: ["d", "arrowright"],
        arrowleft: ["d", "arrowright"],
        d: ["a", "arrowleft"],
        arrowright: ["a", "arrowleft"],
      };
      opposite[k]?.forEach((o) => this.keys.delete(o));
    } else this.keys.delete(k);
  };
  private clearKeys = () => this.keys.clear();

  start() {
    if (this.phase !== "brief") return;
    this.setPhase("hack");
  }

  firePulse() {
    if (this.phase !== "hack" && this.phase !== "upload") return;
    if (this.cooldown > 0) return;
    this.cooldown = config.pulseCooldown;
    this.pulseT = 0;
    this.emit({ type: "pulse" });
    let got = 0;
    for (const d of this.drones) {
      if (d.dead > 0) continue;
      const dx = d.g.position.x - this.player.x;
      const dz = d.g.position.z - this.player.z;
      if (dx * dx + dz * dz > config.pulseRadius * config.pulseRadius) continue;
      d.dead = 0.0001;
      got += 1;
      this.combo = this.time - this.lastHack < 3 ? Math.min(9, this.combo + 1) : 1;
      this.lastHack = this.time;
      const points = 100 * this.combo;
      this.score += points;
      this.hacked += 1;
      this.burst(d.g.position, 26, ["#5ff3ff", "#ffffff", "#ffc46b"]);
      const sp = d.g.position.clone().project(this.camera);
      this.emit({ type: "hack", combo: this.combo, points, x: sp.x, y: sp.y });
    }
    if (got) {
      this.stop = config.hitStop * Math.min(2, got);
      this.kick(0.6 + got * 0.4);
      this.flash = Math.max(this.flash, 0.25);
    }
    if (this.phase === "hack" && this.hacked >= config.dronesToHack) this.setPhase("upload");
  }

  private setPhase(p: Phase) {
    this.phase = p;
    this.phaseTime = 0;
    this.emit({ type: "phase", phase: p });
  }

  private kick(s: number) {
    this.kickFrame = this.frame;
    this.kickStrength = s;
  }

  // ------------------------------------------------------------------ drones & hazards
  private spawnDrone() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 0),
      new THREE.MeshLambertMaterial({ color: "#2a2438", flatShading: true }),
    );
    g.add(body);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshBasicMaterial({ color: "#ff2a4d" }),
    );
    eye.position.set(0, -0.1, 0.38);
    g.add(eye);
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.04, 0.1),
        new THREE.MeshBasicMaterial({ color: "#ff3bd0" }),
      );
      r.position.set(Math.cos((i * Math.PI) / 2) * 0.6, 0.25, Math.sin((i * Math.PI) / 2) * 0.6);
      r.name = "rotor";
      g.add(r);
    }
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 3.4, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#ff2a4d",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beam.position.y = -1.7;
    g.add(beam);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.25, 32),
      new THREE.MeshBasicMaterial({
        color: "#ff2a4d",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    this.world.add(ring);
    const angle = Math.random() * Math.PI * 2;
    g.position.set(Math.cos(angle) * 12, 3.4, Math.sin(angle) * 12);
    this.world.add(g);
    this.drones.push({
      g,
      beam,
      ring,
      angle,
      radius: 3.6 + Math.random() * 2.2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.4),
      t: Math.random() * 2,
      dead: 0,
      gasAt: 2 + Math.random() * 3,
    });
    this.emit({ type: "spawn" });
  }

  private dropGas(x: number, z: number) {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: "#8fe08a",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    m.position.set(x, 0.5, z);
    this.world.add(m);
    this.puffs.push({ m, t: 0, x, z });
  }

  private hurt() {
    if (this.invuln > 0 || this.phase === "win") return;
    this.invuln = config.invuln;
    this.hits += 1;
    this.combo = 1;
    this.shield -= 1;
    if (this.shield <= 0) {
      this.shield = config.shield;
      this.score = Math.max(0, this.score - 200);
    }
    this.kick(1.4);
    this.flash = 0.7;
    this.stop = config.hitStop;
    this.burst(this.player.clone().setY(1), 14, ["#ff2a4d", "#ff8ac4"]);
    this.emit({ type: "hit", shield: this.shield });
  }

  private burst(at: THREE.Vector3, n: number, colors: string[]) {
    for (let i = 0; i < n; i++) {
      if (this.sparks.length >= 600) this.sparks.shift();
      const a = Math.random() * Math.PI * 2;
      const up = 2 + Math.random() * 4;
      const sp = 2 + Math.random() * 4;
      this.sparks.push({
        p: at.clone(),
        v: new THREE.Vector3(Math.cos(a) * sp, up, Math.sin(a) * sp),
        life: 0.5 + Math.random() * 0.5,
        age: 0,
        c: new THREE.Color(colors[i % colors.length] ?? "#fff"),
      });
    }
  }

  // ------------------------------------------------------------------ loop
  run() {
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.fpsFrames += 1;
      this.fpsT += dt;
      if (this.fpsT >= 1) {
        this.fps = Math.round(this.fpsFrames / this.fpsT);
        this.fpsFrames = 0;
        this.fpsT = 0;
      }
      // hit-stop freezes the simulation; camera kicks and render keep going
      if (this.stop > 0) this.stop -= dt;
      else {
        this.acc += dt;
        while (this.acc >= config.step) {
          this.update(config.step);
          this.acc -= config.step;
        }
      }
      this.frame += 1;
      this.render(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private update(dt: number) {
    this.time += dt;
    this.phaseTime += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    const playing = this.phase === "hack" || this.phase === "upload";

    // movement (camera looks toward -z)
    let ix = this.joy.x;
    let iz = this.joy.y;
    const k = this.keys;
    if (k.has("a") || k.has("arrowleft")) ix -= 1;
    if (k.has("d") || k.has("arrowright")) ix += 1;
    if (k.has("w") || k.has("arrowup")) iz -= 1;
    if (k.has("s") || k.has("arrowdown")) iz += 1;
    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }
    if (!playing) ix = iz = 0;
    this.vel.x += (ix * config.speed - this.vel.x) * Math.min(1, dt * 12);
    this.vel.z += (iz * config.speed - this.vel.z) * Math.min(1, dt * 12);
    this.player.x = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, this.player.x + this.vel.x * dt));
    this.player.z = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, this.player.z + this.vel.z * dt));
    if (!Number.isFinite(this.player.x) || !Number.isFinite(this.player.z))
      this.player.set(0, 0, 6);
    this.walk += Math.hypot(this.vel.x, this.vel.z) * dt;

    // drones
    if (playing) {
      const alive = this.drones.filter((d) => d.dead === 0).length;
      const want = this.phase === "upload" ? 2 : config.maxDrones;
      this.spawnIn -= dt;
      if (alive < want && this.spawnIn <= 0) {
        this.spawnDrone();
        this.spawnIn = 1.6;
      }
    }
    for (const d of this.drones) {
      if (d.dead > 0) {
        d.dead += dt;
        d.g.position.y -= dt * (2 + d.dead * 8);
        d.g.rotation.z += dt * 9;
        (d.beam.material as THREE.MeshBasicMaterial).opacity = 0;
        (d.ring.material as THREE.MeshBasicMaterial).opacity = 0;
        continue;
      }
      d.t += dt;
      d.angle += d.spin * dt * 0.6;
      const tx = this.player.x + Math.cos(d.angle) * d.radius;
      const tz = this.player.z + Math.sin(d.angle) * d.radius * 0.8;
      d.g.position.x += (tx - d.g.position.x) * Math.min(1, dt * 1.2);
      d.g.position.z += (tz - d.g.position.z) * Math.min(1, dt * 1.2);
      d.g.position.y = 3.4 + Math.sin(d.t * 2) * 0.15;
      d.g.children.forEach((c) => {
        if (c.name === "rotor") c.rotation.y += dt * 30;
      });
      // scan beam cycle: 1.1 s telegraph ring, 1.4 s red beam, 1.5 s rest
      const cyc = d.t % 4;
      const beamMat = d.beam.material as THREE.MeshBasicMaterial;
      const ringMat = d.ring.material as THREE.MeshBasicMaterial;
      d.ring.position.set(d.g.position.x, 0.04, d.g.position.z);
      if (cyc < 1.1) {
        beamMat.opacity = 0;
        ringMat.opacity = Math.sin(d.t * 22) > 0 ? 0.55 : 0.15;
      } else if (cyc < 2.5) {
        beamMat.opacity = 0.32;
        ringMat.opacity = 0.8;
        const dx = this.player.x - d.g.position.x;
        const dz = this.player.z - d.g.position.z;
        if (dx * dx + dz * dz < 0.95 * 0.95 && playing) this.hurt(); // hurtbox smaller than the ring
      } else {
        beamMat.opacity = 0;
        ringMat.opacity = 0;
      }
      d.gasAt -= dt;
      if (d.gasAt <= 0 && playing) {
        d.gasAt = 4 + Math.random() * 3;
        this.dropGas(d.g.position.x, d.g.position.z);
      }
    }
    this.drones = this.drones.filter((d) => {
      if (d.dead > 1.2) {
        this.world.remove(d.g, d.ring);
        return false;
      }
      return true;
    });
    // gas: grows in 0.6 s, harmful after 0.5 s, fades out by 4.5 s
    for (const g of this.puffs) {
      g.t += dt;
      const s = Math.min(1, g.t / 0.6) * 1.35;
      g.m.scale.set(s, s * 0.6, s);
      g.m.rotation.y += dt * 0.5;
      (g.m.material as THREE.MeshBasicMaterial).opacity =
        Math.min(0.45, g.t) * Math.max(0, 1 - (g.t - 3.5));
      const dx = this.player.x - g.x;
      const dz = this.player.z - g.z;
      if (g.t > 0.5 && g.t < 4 && dx * dx + dz * dz < 1.0 && playing) this.hurt();
    }
    this.puffs = this.puffs.filter((g) => {
      if (g.t > 4.5) {
        this.world.remove(g.m);
        return false;
      }
      return true;
    });

    // upload at the terminal
    if (this.phase === "upload") {
      const dx = this.player.x - TERMINAL.x;
      const dz = this.player.z - TERMINAL.z;
      if (dx * dx + dz * dz < 2.4 * 2.4) {
        const before = Math.floor(this.progress * 10);
        this.progress = Math.min(1, this.progress + dt / config.uploadSeconds);
        if (Math.floor(this.progress * 10) > before)
          this.emit({ type: "upload", progress: this.progress });
        if (this.progress >= 1) this.winNow();
      }
    }

    // sparks
    for (const s of this.sparks) {
      s.age += dt;
      s.v.y -= 9 * dt;
      s.p.addScaledVector(s.v, dt);
    }
    this.sparks = this.sparks.filter((s) => s.age < s.life);
    if (this.pulseT < 1) this.pulseT += dt;
  }

  private winNow() {
    for (const d of this.drones)
      if (d.dead === 0) {
        d.dead = 0.0001;
        this.burst(d.g.position, 20, ["#5ff3ff", "#ffffff"]);
      }
    this.score += 500 + Math.max(0, 3 - this.hits) * 200;
    this.flash = 1;
    this.kick(1.8);
    this.burst(TERMINAL.clone().setY(1.5), 60, ["#5ff3ff", "#ffffff", "#ff4f9a", "#ffc46b"]);
    this.setPhase("win");
    this.emit({ type: "win", score: this.score, seconds: Math.round(this.time), hits: this.hits });
  }

  private render(dt: number) {
    const t = this.time;
    // hero card: yaw-only billboard, walk bob and a small lean (pixels untouched)
    const moving = Math.hypot(this.vel.x, this.vel.z) / config.speed;
    const bob = Math.abs(Math.sin(this.walk * 2.2)) * 0.06 * moving + Math.sin(t * 2.2) * 0.03;
    this.hero.position.set(this.player.x, 0.22 + bob, this.player.z);
    this.hero.rotation.set(
      0,
      Math.atan2(this.camera.position.x - this.player.x, this.camera.position.z - this.player.z),
      -this.vel.x * 0.012,
    );
    (this.hero.material as THREE.MeshBasicMaterial).opacity =
      this.invuln > 0 && Math.sin(t * 40) > 0.3 ? 0.55 : 1;
    this.disc.position.set(this.player.x, 0.16 + bob * 0.5, this.player.z);
    this.heroShadow.position.set(this.player.x, 0.02, this.player.z);
    // pulse ring
    const pm = this.pulseRing.material as THREE.MeshBasicMaterial;
    if (this.pulseT < 0.45) {
      const u = this.pulseT / 0.45;
      const r = 0.6 + smoother(u) * config.pulseRadius;
      this.pulseRing.scale.set(r, r, r);
      this.pulseRing.position.set(this.player.x, 0.08, this.player.z);
      pm.opacity = 0.9 * (1 - u);
    } else pm.opacity = 0;
    // terminal pulses when it is the goal
    const goal = this.phase === "upload";
    (this.terminalRing.material as THREE.MeshBasicMaterial).opacity = goal
      ? 0.45 + 0.35 * Math.sin(t * 6)
      : 0.15;
    (this.terminalHolo.material as THREE.MeshBasicMaterial).color.set(
      goal && this.progress > 0 ? "#ff3b6b" : "#5ff3ff",
    );
    this.terminalHolo.rotation.y = Math.sin(t) * 0.2;
    // sparks buffer
    this.sparks.forEach((s, i) => {
      this.sparkPos.set([s.p.x, s.p.y, s.p.z], i * 3);
      const f = 1 - s.age / s.life;
      this.sparkCol.set([s.c.r * f, s.c.g * f, s.c.b * f], i * 3);
    });
    this.sparkGeo.setDrawRange(0, this.sparks.length);
    (this.sparkGeo.attributes["position"] as THREE.BufferAttribute).needsUpdate = true;
    (this.sparkGeo.attributes["color"] as THREE.BufferAttribute).needsUpdate = true;

    // camera: smooth follow, slow push-in during upload, close shot at the win
    const portrait = this.camera.aspect < 1;
    let dist = portrait ? 10.5 : 8.5;
    let height = portrait ? 7.2 : 5.6;
    let blur = 0;
    if (this.phase === "brief") {
      const a = t * 0.15 + 0.6;
      this.camPos.lerp(
        new THREE.Vector3(Math.sin(a) * 14, 7, Math.cos(a) * 14 - 1),
        Math.min(1, dt * 1.5),
      );
      this.camLook.lerp(new THREE.Vector3(0, 1, -2), Math.min(1, dt * 2));
    } else {
      if (this.phase === "upload" && this.progress > 0) {
        dist -= 2 * this.progress;
        height -= 1.5 * this.progress;
      }
      if (this.phase === "win") {
        const u = smoother(Math.min(1, this.phaseTime / 1.4));
        dist -= 5 * u;
        height -= 4.4 * u;
        blur = u;
      }
      const target = new THREE.Vector3(this.player.x * 0.85, height, this.player.z + dist);
      this.camPos.lerp(target, Math.min(1, dt * 3));
      this.camLook.lerp(
        new THREE.Vector3(this.player.x, this.phase === "win" ? 1.4 : 1, this.player.z - 1.5),
        Math.min(1, dt * 4),
      );
    }
    this.camera.position.copy(this.camPos);
    const kf = this.frame - this.kickFrame;
    if (kf >= 0 && kf < 7) {
      const a = (1 - kf / 7) * this.kickStrength * 0.12 * (kf % 2 ? -1 : 1);
      this.camera.position.x += a;
      this.camera.position.y -= a * 0.5;
    }
    this.camera.lookAt(this.camLook);

    // world -> target, then ink + flash + blur post, then the hero card on top
    this.flash *= 0.86;
    this.post.uniforms["uFlash"]!.value = this.flash;
    this.post.uniforms["uBlur"]!.value = blur;
    this.renderer.setRenderTarget(this.rt);
    this.renderer.setClearColor("#120818");
    this.renderer.clear();
    this.renderer.render(this.world, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.postScene, this.postCam);
    this.renderer.clearDepth();
    this.renderer.render(this.heroScene, this.camera);
  }

  resize = () => {
    const w = this.canvas.clientWidth || 390;
    const h = this.canvas.clientHeight || 700;
    this.renderer.setSize(w, h, false);
    const pr = this.renderer.getPixelRatio();
    this.rt.setSize(Math.round(w * pr), Math.round(h * pr));
    this.post.uniforms["uTexel"]!.value.set(1 / (w * pr), 1 / (h * pr));
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? 62 : 50; // portrait sees more
    this.camera.updateProjectionMatrix();
  };

  /** opengame-style invariants, callable from the test harness */
  runSelfTests() {
    const ok = (name: string, pass: boolean) => ({ name, pass });
    return [
      ok("player finite", Number.isFinite(this.player.x) && Number.isFinite(this.player.z)),
      ok(
        "player in bounds",
        Math.abs(this.player.x) <= BOUNDS.x &&
          this.player.z >= BOUNDS.z0 &&
          this.player.z <= BOUNDS.z1,
      ),
      ok(
        "hero drawn last, no depth test",
        !(this.hero.material as THREE.MeshBasicMaterial).depthTest,
      ),
      ok("hero unlit, no fog", (this.hero.material as THREE.MeshBasicMaterial).fog === false),
      ok("drones <= 4", this.drones.filter((d) => d.dead === 0).length <= 4),
    ];
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKey);
    window.removeEventListener("blur", this.clearKeys);
    document.removeEventListener("visibilitychange", this.clearKeys);
    this.rt.dispose();
    this.renderer.dispose();
    (window as unknown as { __nbArena?: unknown }).__nbArena = undefined;
  }
}

// ink from depth jumps (2nd difference of 1/z is 0 on planes: no false lines),
// impact flash, lens blur for the close shot, display gamma.
const POST_FRAG = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 uTexel; uniform float uNear; uniform float uFar; uniform float uFlash; uniform float uBlur; uniform float uInk;
varying vec2 vUv;
float invz(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = (uNear*uFar)/(uFar - d*(uFar-uNear)); return 1.0/z; }
void main(){
  vec3 c = texture2D(tColor, vUv).rgb;
  if (uBlur > 0.01) {
    float dc = invz(vUv);
    vec3 acc = c; float n = 1.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.785;
      vec2 o = vec2(cos(a), sin(a)) * uTexel * 7.0 * uBlur;
      acc += texture2D(tColor, vUv + o).rgb + texture2D(tColor, vUv + o * 2.0).rgb; n += 2.0;
    }
    c = mix(c, acc / n, uBlur);
  }
  vec2 o = uTexel * uInk;
  float zc = invz(vUv);
  float ex = abs(invz(vUv + vec2(o.x,0.)) + invz(vUv - vec2(o.x,0.)) - 2.0*zc);
  float ey = abs(invz(vUv + vec2(0.,o.y)) + invz(vUv - vec2(0.,o.y)) - 2.0*zc);
  float edge = smoothstep(0.008, 0.03, (ex + ey) / max(zc, 1e-4));
  float far = 1.0 - smoothstep(60.0, 160.0, 1.0/zc);
  c = mix(c, vec3(0.012), edge * far * 0.95);
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 0.5;
  c = mix(c, vec3(1.0), uFlash * (0.35 + dot(q,q) * 2.0));
  c = pow(max(c, 0.0), vec3(1.0/2.2));
  gl_FragColor = vec4(c, 1.0);
}`;

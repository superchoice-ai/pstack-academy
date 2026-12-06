#!/usr/bin/env node
// Prints the device x case matrix from test-results/devices.json (written by `npm run test:devices`).
// Cell: ok = passed, FAIL = failed, - = not applicable. R = finger input was real (CDP), E = emulated.
import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "test-results/devices.json";
const data = JSON.parse(readFileSync(file, "utf8"));

const rows = new Map(); // project -> Map(case -> cell)
const cases = [];
const ms = new Map();

function walk(suite) {
  for (const spec of suite.specs ?? []) {
    if (!cases.includes(spec.title)) cases.push(spec.title);
    for (const t of spec.tests) {
      const r = t.results.at(-1);
      if (!r) continue;
      const input =
        r.annotations?.find((a) => a.type === "input")?.description ??
        t.annotations?.find((a) => a.type === "input")?.description;
      const tag = input === "real" ? " R" : input === "emulated" ? " E" : "";
      const cell = r.status === "skipped" ? "-" : r.status === "passed" ? `ok${tag}` : `FAIL${tag}`;
      if (!rows.has(t.projectName)) rows.set(t.projectName, new Map());
      rows.get(t.projectName).set(spec.title, cell);
      ms.set(t.projectName, (ms.get(t.projectName) ?? 0) + r.duration);
    }
  }
  for (const s of suite.suites ?? []) walk(s);
}
for (const s of data.suites) walk(s);

const short = (c) => c.replace(/ \(stick finger gone.*\)/, "").replace(/^(.{34}).*$/, "$1…");
const head = ["device", ...cases.map(short), "cpu s"];
const lines = [head, head.map(() => "---")];
let fails = 0;
for (const [project, byCase] of rows) {
  const cells = cases.map((c) => byCase.get(c) ?? "-");
  fails += cells.filter((c) => c.startsWith("FAIL")).length;
  lines.push([project, ...cells, (ms.get(project) / 1000).toFixed(0)]);
}
console.log(lines.map((l) => `| ${l.join(" | ")} |`).join("\n"));
const st = data.stats ?? {};
console.log(
  `\nexpected ${st.expected} | unexpected ${st.unexpected} | skipped ${st.skipped} | flaky ${st.flaky} | wall ${(st.duration / 1000).toFixed(0)} s`,
);
console.log(
  "R = real CDP multi-touch (Chromium). E = emulated (synthetic PointerEvent/TouchEvent in the page).",
);
console.log(
  "Dropped pointerup, touchend-only, lost capture and stale pointer are emulated on every engine.",
);
process.exit(fails || st.unexpected ? 1 : 0);

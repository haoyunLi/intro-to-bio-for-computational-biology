import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const window = {};
for (const name of ["paper-cases", "paper-sketch", "paper-pairs"]) {
  const file = new URL(`../assets/js/${name}.js`, import.meta.url);
  vm.runInNewContext(
    readFileSync(file, "utf8"),
    { window },
    { filename: name },
  );
}

const papers = window.BIOCS_PAPERS;
const sketch = window.BIOCS_PAPER_SKETCH;
assert.deepEqual(
  Array.from(papers, (p) => p.id),
  ["enact", "sthd", "scdesign3", "omiclip", "boundary"],
);
const [enact, sthd, scdesign3] = papers;
const near = (a, b) =>
  assert.ok(Math.abs(a - b) <= 0.000501, `expected ${b}, received ${a}`);
const clean = (value) =>
  assert.doesNotMatch(value, /undefined|NaN|Infinity|\.[0-9]{8,}|\/Users\//);
let states = 0;
let diagrams = 0;

for (const paper of papers) {
  const { min, max, initial, step } = paper.control;
  const ticks = Math.round((max - min) / step);
  const values = Array.from(
    { length: ticks + 1 },
    (_, i) => +(min + i * step).toFixed(6),
  );
  assert.equal(values.at(-1), max);
  assert.ok(values.includes(initial));
  assert.equal(paper.presets.length, 2);
  for (const preset of paper.presets) assert.ok(values.includes(preset.value));
  assert.equal(new URL(paper.source.url).hostname, "doi.org");
  assert.ok(paper.check.options[paper.check.correct]);
  clean(JSON.stringify(paper));
  let previous;
  for (const value of values) {
    const result = paper.run(value);
    clean(JSON.stringify(result));
    assert.equal(result.steps.length, 4);
    assert.equal(result.metrics.length, 2);
    assert.equal(result.plot.legend.length, 2);
    assert.notDeepEqual(result, previous);
    previous = result;
    const { rows, max: limit } = result.plot;
    assert.ok(rows.length >= 2 && rows.length <= 5);
    for (const { a, b } of rows) {
      assert.ok(a >= 0 && a <= limit);
      assert.ok(b >= 0 && b <= limit);
    }
    result.steps.forEach(({ title, math, body, row }, i) => {
      assert.ok(title && math && body && rows[row]);
      const svg = sketch(paper.id, value, i);
      clean(svg);
      assert.match(svg, /viewBox="0 0 320 116"/);
      assert.match(svg, /role="img" aria-label="[^"]+"/);
      assert.doesNotMatch(svg, /<script|<image|<foreignObject/);
      diagrams++;
    });
    states++;
  }
}

// Every shared gene count is conserved here because A and B tile the entire bin.
for (let area = 5; area <= 95; area += 5) {
  const [ag, ah, bg, bh] = enact.run(area).plot.rows;
  for (const method of ["a", "b"]) {
    assert.equal(ag[method] + bg[method], 10);
    assert.equal(ah[method] + bh[method], 10);
  }
  assert.equal(ag.a, ah.a);
  assert.equal(ag.a + ah.a, area / 5);
  assert.deepEqual([ag.b, ah.b, bg.b, bh.b], [8, 2, 2, 8]);
  assert.equal(ag.a === ag.b, area === 80);
  assert.equal(ah.a === ah.b, area === 20);
}

// Independent closed forms for two observations and a symmetric pair of graph edges.
const high = 2 * (Math.log(5) - 0.2 * Math.log(4));
const low = 2 * (Math.log(5) - 0.8 * Math.log(4));
for (let tick = 0; tick <= 20; tick++) {
  const beta = tick / 10;
  const { plot, metrics, headline } = sthd.run(beta);
  const [counts, edge, total] = plot.rows;
  near(counts.a, low);
  near(counts.b, high);
  near(edge.a, beta * high);
  near(edge.b, beta * low);
  near(total.a, low + beta * high);
  near(total.b, high + beta * low);
  assert.equal(+metrics[0].value, total.a);
  assert.equal(+metrics[1].value, total.b);
  assert.equal(Math.sign(total.a - total.b), Math.sign(beta - 1));
  assert.ok(
    headline.includes(beta === 1 ? "相同" : beta < 1 ? "偏 A" : "偏 B"),
  );
}

// Recover both marginals, a conditional probability and phi from the 2 × 2 table.
for (let overlap = 0; overlap <= 30; overlap++) {
  const { plot, metrics } = scdesign3.run(overlap);
  const [a, b, c, d] = plot.rows.map((r) => r.b);
  assert.equal(a, overlap);
  assert.equal(a + b, 40);
  assert.equal(a + c, 30);
  assert.equal(a + b + c + d, 100);
  assert.equal(
    plot.rows.every((row) => row.a === row.b),
    overlap === 12,
  );
  assert.equal(metrics[0].value, `${overlap * 2.5}%`);
  const phi =
    (a * d - b * c) / Math.sqrt((a + b) * (a + c) * (d + b) * (d + c));
  assert.equal(metrics[1].value, phi.toFixed(2));
}

for (const paper of papers) {
  const paired = window.BIOCS_PAIRS[paper.id];
  assert.equal(paired.options.length, 2);
  assert.ok(paired.title && paired.where && paired.url.startsWith("https://"));
}
for (let s = 20; s <= 90; s += 5) {
  const { metrics, plot } = papers[3].run(s / 100);
  const estimate = (120 + 8 * s) / (60 + s);
  assert.equal(metrics[0].value, estimate.toFixed(2));
  assert.equal(metrics[1].value, (6 - estimate).toFixed(2));
  assert.equal(plot.rows[0].b, 5);
  assert.ok(plot.rows.every((row) => row.a === 6));
  assert.equal(plot.rows[1].b, +metrics[0].value);
}
assert.equal(sketch("unknown", 1), "");
assert.equal(sketch("sthd", NaN), "");
assert.equal(sketch("enact", "<script>"), "");
console.log(
  `PASS · ENACT, STHD, scDesign3, OmiCLIP · ${states} settings · ${diagrams} step diagrams`,
);
// Check the entire slider domain. Each inverse exercise must have exactly one
// reachable solution, and the figure and explanation must refer to that step.
for (const [i, entry] of papers.entries()) {
  const { practice, control } = entry;
  const ticks = Array.from(
    { length: 1 + Math.round((control.max - control.min) / control.step) },
    (_, i) => +(control.min + i * control.step).toFixed(5),
  );
  const rows = ticks.map((v) => entry.run(v));
  const solutions = [
    [
      (r) => r.plot.rows[0].a === r.plot.rows[0].b,
      ({
        plot: {
          rows: [g, h],
        },
      }) => g.a + h.a === g.b + h.b && g.a !== g.b && h.a !== h.b,
    ],
    [
      (r) => r.plot.rows[2].a === r.plot.rows[2].b,
      (r, v) =>
        r.plot.rows[2].a > r.plot.rows[2].b &&
        ticks.findIndex(
          (_, i) => rows[i].plot.rows[2].a > rows[i].plot.rows[2].b,
        ) === ticks.indexOf(v),
    ],
    [
      (r) => Number(r.metrics[1].value) === 0,
      (r) =>
        r.plot.rows[0].b / 40 === 0.5 &&
        r.plot.rows[0].b + r.plot.rows[2].b === 30,
    ],
    [
      (r) => r.plot.rows[0].b === r.plot.rows[1].b,
      (r) => Number(r.metrics[1].value) === 0.4,
    ],
    [
      (r, v) => Math.abs(v - 6) === 1 && r.plot.rows[0].b === 3,
      (r, v) =>
        v > 6 &&
        r.plot.rows[0].b === 8 &&
        rows[ticks.indexOf(v) - 1].plot.rows[0].b < 8,
    ],
  ];
  assert.equal(practice.tasks.length, 2);
  assert.ok(practice.clue.length >= 12 && rows[0].steps[practice.see]?.math);
  for (const [j, t] of practice.tasks.entries()) {
    assert.ok(t.prompt && t.hint && t.why && rows[0].steps[t.step]?.math);
    const matches = ticks.filter((v, k) => solutions[i][j](rows[k], v));
    assert.deepEqual(matches, [t.answer], entry.id + " task " + j);
  }
}
console.log(
  "PASS · 10 inverse exercises with unique solutions across all control values",
);

const expectedCounts = [1, 2, 3, 6, 8, 8, 9];
// Compare with the actual dot coordinates, not just the two displayed readouts.
for (let cut = 3; cut <= 9; cut++) {
  const drawing = sketch("boundary", cut, 1);
  const points = [...drawing.matchAll(/<circle cx="(\d+)"/g)].map((m) => +m[1]);
  assert.equal(points.length, 12);
  assert.equal(
    points.filter((x) => x < 16 + 24 * cut).length,
    expectedCounts[cut - 3],
  );
  const r = papers[4].run(cut);
  assert.equal(r.plot.rows[0].b, expectedCounts[cut - 3]);
  assert.equal(r.plot.rows[1].b, 12 - expectedCounts[cut - 3]);
}

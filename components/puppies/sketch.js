// Every sketch card gets its own hand-drawn frame, seeded from the puppy's slug
// so the same pup always looks the same on the server and the client.

const WASHES = ["#f2be6b", "#f9cdbf", "#bfddf5", "#fbe3b4", "#e8c39a"];
const INKS = ["#c2622b", "#a24a1a", "#2a170e", "#d4893f"];
const DOODLES = ["sparkle", "heart", "dashes", "swirl", "dots", "paw"];

// arcs (in half-turns) where doodles may sit around the frame
const DOODLE_ARCS = [
  [0.86, 1.08],
  [1.16, 1.42],
  [-0.08, 0.16],
];

const TAU = 2 * Math.PI;
const fixed = (n) => n.toFixed(2);

// fnv-1a hash feeding a mulberry32 generator
function seededRandom(seed) {
  let hash = 0x811c9dc5;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 0x1000193);
  let state = hash >>> 0;

  return () => {
    let t = (state = (state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

// a wobbly circle (or arc) around the centre of a 100x100 box
function wobblyRing(random, radius, wobble, count = 40, start = 0, sweep = TAU) {
  const phases = [6.28 * random(), 6.28 * random(), 6.28 * random()];
  const squash = 1 + (random() - 0.5) * 0.05;
  const steps = sweep >= TAU ? count : count - 1;
  const points = [];

  for (let i = 0; i < count; i++) {
    const angle = start + (i / steps) * sweep;
    const r =
      radius +
      wobble *
        (0.55 * Math.sin(2 * angle + phases[0]) +
          0.3 * Math.sin(3 * angle + phases[1]) +
          0.15 * Math.sin(5 * angle + phases[2]));
    points.push([50 + Math.cos(angle) * r * squash, 50 + (Math.sin(angle) * r) / squash]);
  }
  return points;
}

// catmull-rom through the points, written out as cubic beziers
function smoothPath(points, closed) {
  const count = points.length;
  const at = (i) => points[closed ? (i + count) % count : Math.min(count - 1, Math.max(0, i))];
  const segments = closed ? count : count - 1;
  let d = `M${fixed(points[0][0])} ${fixed(points[0][1])}`;

  for (let i = 0; i < segments; i++) {
    const [prev, from, to, next] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [from[0] + (to[0] - prev[0]) / 6, from[1] + (to[1] - prev[1]) / 6];
    const c2 = [to[0] - (next[0] - from[0]) / 6, to[1] - (next[1] - from[1]) / 6];
    d += `C${fixed(c1[0])} ${fixed(c1[1])} ${fixed(c2[0])} ${fixed(c2[1])} ${fixed(to[0])} ${fixed(to[1])}`;
  }
  return closed ? `${d}Z` : d;
}

export function maskUrl(d) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="#000"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function sketchFor(slug) {
  const random = seededRandom(slug);
  const pick = (list) => list[Math.floor(random() * list.length)];

  const mask = smoothPath(wobblyRing(random, 45.5, 2.6), true);
  const outline = smoothPath(wobblyRing(random, 47.8, 3.1), true);
  const retraceStart = random() * TAU;
  const retrace = smoothPath(
    wobblyRing(random, 49, 3.4, 30, retraceStart, Math.PI * (1.15 + 0.5 * random())),
    false,
  );
  const wash = {
    d: smoothPath(wobblyRing(random, 46.5, 3.6), true),
    dx: (random() - 0.5) * 9,
    dy: 3 + 4 * random(),
    color: pick(WASHES),
  };
  const tilt = (random() - 0.5) * 5;

  const arcs = DOODLE_ARCS.map((arc) => ({ arc, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ arc }) => arc);
  const doodleCount = 2 + Math.floor(2 * random());
  const used = new Set();
  const doodles = [];

  for (let i = 0; i < doodleCount; i++) {
    let kind = pick(DOODLES);
    if (used.has(kind)) kind = DOODLES.find((k) => !used.has(k));
    used.add(kind);

    const [from, to] = arcs[i];
    const angle = Math.PI * (from + random() * (to - from));
    const distance = 55 + 4 * random();
    doodles.push({
      kind,
      x: 50 + Math.cos(angle) * distance,
      y: 50 + Math.sin(angle) * distance,
      rot: (random() - 0.5) * 50,
      size: 0.85 + 0.35 * random(),
      ink: pick(INKS),
    });
  }

  return { mask, outline, retrace, wash, tilt, doodles };
}

// Pure maths behind PupJourney: where each stop sits for a given scroll position,
// which scroll ranges he holds still at a stop, and the hop between two stops.

// the point between his feet, in figure coordinates
export const FOOT = { x: 150, y: 228 };
// where the feet rest when he's peeking over a ledge
export const PEEK_FOOT_Y = 159;

// visible bounds of the figure per pose: [left, top, right, bottom]
const DEFAULT_BOX = [48, 30, 288, 236];
const BOXES = {
  sit: [50, 26, 284, 234],
  peek: [148, 34, 280, 163],
  snug: [148, 40, 280, 163],
  bow: [58, 56, 292, 236],
};
export const boxFor = (pose) => BOXES[pose] ?? DEFAULT_BOX;

// fraction of the safe area a stop should be centred in while he waits there
export const LANE_BAND = [0.6, 0.86];
export const PAGE_BAND = [0.42, 0.78];

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smoothstep = (t) => t * t * (3 - 2 * t);
const ramp = (from, to, t) => (to === from ? +(t >= to) : smoothstep(clamp01((t - from) / (to - from))));
const lerp = (a, b, t) => a + (b - a) * t;
const lerpBox = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];

// soft versions of max/min, so he eases into the screen edges instead of hitting them
const softMax = (value, floor, softness) => {
  const k = (value - floor) / softness;
  return k > 20 ? value : floor + softness * Math.log1p(Math.exp(k));
};
const softMin = (value, ceiling, softness) => -softMax(-value, -ceiling, softness);

function bezier(p0, c1, c2, p1, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p1.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p1.y,
  };
}

// viewport top of a tracked element for the given scroll
function trackTop(track, scroll) {
  if (track.kind === "page") return track.top - scroll;
  if (track.kind === "screen") return track.top;
  // pinned inside a sticky parent: moves with the page outside [from, to]
  if (scroll < track.from) return track.top - (scroll - track.from);
  if (scroll > track.to) return track.top - (scroll - track.to);
  return track.top;
}

// viewport position of a stop's feet
export const stopPoint = (stop, scroll) => ({
  x: stop.x + FOOT.x * stop.s,
  y: trackTop(stop.track, scroll) + FOOT.y * stop.s,
});

// Which stop he's at (t = 0), or which leg he's on and how far along it.
export function segmentAt(holds, scroll) {
  if (!holds.length || scroll <= holds[0][1]) return { k: 0, t: 0 };
  for (let k = 0; k < holds.length - 1; k++) {
    const leave = holds[k][1];
    const arrive = holds[k + 1][0];
    if (scroll < arrive) return { k, t: clamp01((scroll - leave) / Math.max(1, arrive - leave)) };
    if (scroll <= holds[k + 1][1]) return { k: k + 1, t: 0 };
  }
  return { k: holds.length - 1, t: 0 };
}

// keep the figure (scaled box around the feet) inside the safe area
function keepInside(x, y, scale, box, safe) {
  const soft = 8;
  const left = (FOOT.x - box[0]) * scale;
  const right = (box[2] - FOOT.x) * scale;
  const top = (FOOT.y - box[1]) * scale;
  const bottom = (box[3] - FOOT.y) * scale;

  return {
    x:
      safe.right - safe.left > left + right
        ? softMin(softMax(x, safe.left + left, soft), safe.right - right, soft)
        : (safe.left + safe.right) / 2 - (right - left) / 2,
    y:
      safe.bottom - safe.top > top + bottom
        ? softMin(softMax(y, safe.top + top, soft), safe.bottom - bottom, soft)
        : safe.bottom - bottom,
  };
}

// An s-curve between two stops. Stops that are nearly stacked get a sideways
// swing towards the middle of the screen so he doesn't just slide up or down.
function hopPath(from, to, safe) {
  const dx = to.x - from.x;
  const width = safe.right - safe.left;
  const pull = Math.max(Math.abs(dx) * 0.45, 0);
  const dir = dx >= 0 ? 1 : -1;
  let c1 = { x: from.x + dir * pull, y: from.y };
  let c2 = { x: to.x - dir * pull, y: to.y };

  const minSwing = width * 0.14;
  if (Math.abs(dx) < minSwing) {
    const towardsMiddle = (from.x + to.x) / 2 < (safe.left + safe.right) / 2 ? 1 : -1;
    const swing = towardsMiddle * (minSwing - Math.abs(dx)) * 0.9;
    c1 = { x: c1.x + swing, y: lerp(from.y, to.y, 0.2) };
    c2 = { x: c2.x + swing, y: lerp(from.y, to.y, 0.8) };
  }

  const inside = (p) => ({
    x: Math.min(safe.right, Math.max(safe.left, p.x)),
    y: Math.min(safe.bottom, Math.max(safe.top, p.y)),
  });
  return { p0: from, c1: inside(c1), c2: inside(c2), p1: to };
}

// distance travelled along the path up to `t`, for the walk cycle
function walkedAlong(path, t) {
  const end = clamp01(t);
  const steps = Math.max(1, Math.ceil(end * 32));
  let walked = 0;
  let prev = path.p0;
  for (let i = 1; i <= steps; i++) {
    const p = bezier(path.p0, path.c1, path.c2, path.p1, (i / steps) * end);
    walked += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return walked;
}

// Where he is for a scroll position: resting at stop k, or on the leg k -> k+1.
export function routeAt(stops, holds, scroll, { safe, blend }) {
  const { k, t } = segmentAt(holds, scroll);

  if (t <= 0 || k >= stops.length - 1) {
    const stop = stops[k];
    const at = stopPoint(stop, scroll);
    const pos = keepInside(at.x, at.y, stop.s, stop.box, safe);
    return { x: pos.x, y: pos.y, s: stop.s, front: !stop.behind, airborne: false, k, t: 0, walked: 0 };
  }

  const from = stops[k];
  const to = stops[k + 1];
  const leave = holds[k][1];
  const arrive = holds[k + 1][0];
  const span = Math.max(1, arrive - leave);
  const progress = clamp01((scroll - leave) / span);

  const start = stopPoint(from, leave);
  const end = stopPoint(to, arrive);
  const path = hopPath(
    { x: start.x, y: start.y - from.sink * from.s },
    { x: end.x, y: end.y - to.sink * to.s },
    safe,
  );
  const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
  const point = bezier(path.p0, path.c1, path.c2, path.p1, eased);
  const scale = lerp(from.s, to.s, smoothstep(clamp01(progress / 0.65)));

  // near either end, follow the stop's live position so moving stops stay attached
  const edge = Math.min(0.3, Math.max(0.06, blend / span));
  const leaving = 1 - ramp(0, edge, progress);
  const arriving = ramp(1 - edge, 1, progress);
  let y =
    point.y +
    leaving * (stopPoint(from, scroll).y - start.y) +
    arriving * (stopPoint(to, scroll).y - end.y);
  const x = point.x;
  y += from.sink * from.s * (1 - ramp(0, 0.22, progress)) + to.sink * to.s * ramp(0.78, 1, progress);

  // climbing out of / into a spot he hides behind is a little jump
  let airborne = false;
  if (from.behind && progress < 0.36) {
    y -= Math.sin((progress / 0.36) * Math.PI) * Math.min(64 * from.s, 72);
    airborne = progress < 0.32;
  }
  if (to.behind && progress > 0.68) {
    y -= Math.sin(((progress - 0.68) / 0.32) * Math.PI) * Math.min(56 * to.s, 60);
    airborne = true;
  }
  if (from.sink && progress < 0.2) airborne = true;
  const front = !((from.behind && progress < 0.12) || (to.behind && progress > 0.92));

  const box =
    progress < 0.5
      ? lerpBox(from.box, DEFAULT_BOX, ramp(0, from.sink ? 0.22 : from.behind ? 0.36 : 0.06, progress))
      : lerpBox(DEFAULT_BOX, to.box, ramp(to.sink ? 0.78 : to.behind ? 0.68 : 0.94, 1, progress));
  const pos = keepInside(x, y, scale, box, safe);

  return { x: pos.x, y: pos.y, s: scale, front, airborne, k, t: progress, walked: walkedAlong(path, eased) };
}

// Once scrolling stops, nudge a half-finished jump to one side of it so he
// isn't left hanging in the air.
export function restingScroll(stops, holds, scroll) {
  const { k, t } = segmentAt(holds, scroll);
  if (t <= 0 || k >= stops.length - 1) return scroll;

  const from = stops[k];
  const to = stops[k + 1];
  const takeoff = from.sink ? 0.22 : from.behind ? 0.36 : 0;
  const landing = to.sink ? 0.78 : to.behind ? 0.68 : 1;

  let settled = t;
  if (t < takeoff) settled = t < takeoff / 2 ? 0 : takeoff;
  else if (t > landing) settled = t > (1 + landing) / 2 ? 1 : landing;
  return settled === t ? scroll : holds[k][1] + settled * (holds[k + 1][0] - holds[k][1]);
}

// Turns each stop's preferred [start, end] scroll range into non-overlapping
// holds that leave at least `gaps[i]` of scrolling for the leg after stop i.
export function resolveHolds(ranges, gaps, maxScroll) {
  const holds = ranges.map(([a, b]) => (a <= b ? [a, b] : [(a + b) / 2, (a + b) / 2]));
  if (!holds.length) return holds;

  holds[0][0] = -Infinity;
  const last = holds[holds.length - 1];
  last[1] = Infinity;
  last[0] = Math.min(last[0], maxScroll - 1);

  for (let i = 0; i < holds.length - 1; i++) {
    const cur = holds[i];
    const next = holds[i + 1];

    if (next[0] < cur[1]) {
      const mid = (cur[1] + next[0]) / 2;
      cur[1] = Math.max(cur[0], mid);
      next[0] = Math.min(next[1], mid);
      if (next[0] < cur[1]) next[0] = cur[1];
    }

    // not enough room for the leg: shave both holds evenly, then whichever has slack
    let short = gaps[i] - (next[0] - cur[1]);
    if (short > 0) {
      const fromCur = Math.min(short / 2, cur[1] - cur[0]);
      const fromNext = Math.min(short / 2, next[1] - next[0]);
      cur[1] -= fromCur;
      next[0] += fromNext;
      short -= fromCur + fromNext;
      const more = Math.min(short, next[1] - next[0]);
      next[0] += more;
      short -= more;
      if (short > 0) cur[1] -= Math.min(short, cur[1] - cur[0]);
    }
  }

  for (const hold of holds) if (hold[1] < hold[0]) hold[1] = hold[0];
  return holds;
}

// how much scrolling a leg between two stops gets
export function legLength(from, to, viewH, lane) {
  const drop = (PAGE_BAND[1] - PAGE_BAND[0]) * viewH;
  const shortest = (lane ? 0.32 : 0.5) * viewH;
  const across = Math.abs(to.x + FOOT.x * to.s - (from.x + FOOT.x * from.s));
  return Math.min(viewH * 1.4, Math.max(shortest, Math.hypot(across, drop) * 1.15));
}

// Teddy's skeleton: palette, body part paths, poses and the per-frame transform maths.
// Everything is drawn in a 300x240 box, feet on GROUND_Y.

export const INK = "#2a170e";
export const FUR = "#f2be6b";
export const FUR_SHADE = "#e4a352";
export const CREAM = "#fbe3b4";
export const COLLAR = "#a24a1a";
export const BLUSH = "#f9b9a6";

export const VIEW_W = 300;
export const VIEW_H = 240;
export const GROUND_Y = 228;
export const EYE_Y = 98;

// A wobbly "fluffy" outline: an ellipse made of `bumps` quadratic scallops.
function fluff(cx, cy, rx, ry, bumps, puff, start = -Math.PI / 2, tiltDeg = 0) {
  const tilt = (tiltDeg * Math.PI) / 180;
  const at = (angle, out) => {
    const x = Math.cos(angle) * (rx + out);
    const y = Math.sin(angle) * (ry + (ry / rx) * out);
    return `${(cx + x * Math.cos(tilt) - y * Math.sin(tilt)).toFixed(1)} ${(cy + x * Math.sin(tilt) + y * Math.cos(tilt)).toFixed(1)}`;
  };

  let d = "";
  for (let i = 0; i < bumps; i++) {
    const a = start + (i / bumps) * Math.PI * 2;
    const b = start + ((i + 1) / bumps) * Math.PI * 2;
    d += `${i === 0 ? `M${at(a, 0)}` : ""}Q${at((a + b) / 2, puff * 2.1)} ${at(b, 0)}`;
  }
  return `${d}Z`;
}

const HIP_TAIL = [196, 206];
export const HEAD_PIVOT = [212, 100];
const SHOULDER_NEAR = [186, 194];
const SHOULDER_FAR = [168, 192];
const HIP_NEAR = [110, 194];
const HIP_FAR = [94, 192];
const TAIL_BASE = [84, 150];
const EAR_L = [174, 82];
const EAR_R = [250, 82];

export const JOINTS = {
  shoulderN: SHOULDER_NEAR,
  shoulderF: SHOULDER_FAR,
  hipN: HIP_NEAR,
  hipF: HIP_FAR,
  tailBase: TAIL_BASE,
};

export const PARTS = {
  body: fluff(140, 170, 64, 36, 15, 3.4, Math.PI * 0.95),
  chest: fluff(192, 166, 30, 32, 9, 3.2, Math.PI * 0.6),
  tail: fluff(70, 126, 17, 16, 9, 3.2),
  tailStem: "M86 152 C80 146 76 140 74 136",
  haunch: fluff(110, 204, 30, 24, 10, 3.2, Math.PI),
  haunchPaw: "M112 214 C126 212 142 214 146 221 C148 226 144 229 136 229 L116 229 C108 229 104 224 106 219 Z",
  head: fluff(212, 100, 51, 46, 16, 3.6),
  topknot: fluff(212, 52, 17, 12, 8, 2.9, Math.PI),
  earL: fluff(170, 112, 19, 34, 10, 3.2, -Math.PI / 2, 12),
  earR: fluff(254, 112, 19, 34, 10, 3.2, -Math.PI / 2, -12),
  muzzle:
    "M188 120 C188 106 200 100 212 100 C224 100 236 106 236 120 C236 133 225 140 212 140 C199 140 188 133 188 120 Z",
  nose: "M204.5 111.5 Q212 107.2 219.5 111.5 Q218.2 118.4 212 120 Q205.8 118.4 204.5 111.5 Z",
  mouth: "M212 120 V124.5 M212 124.5 Q207.2 129.6 202.8 125.2 M212 124.5 Q216.8 129.6 221.2 125.2",
  mouthOpen: "M203 126 Q212 122 221 126 Q219 138 212 139 Q205 138 203 126 Z",
  tongue: "M207.6 127.4 Q212 136.6 216.4 127.4 Z",
  collar: "M178 146 Q212 162 246 146 L246 154 Q212 170 178 154 Z",
  tag: "M212 160 C212 156 206 155 206 159.4 C206 163 212 166.6 212 168.4 C212 166.6 218 163 218 159.4 C218 155 212 156 212 160 Z",
  ledgePaws:
    "M175 159 C175 148 181 142 190 142 C199 142 205 148 205 159 Z M219 159 C219 148 225 142 234 142 C243 142 249 148 249 159 Z",
  ledgeToes: "M186 153 v-4.5 M194 153 v-4.5 M230 153 v-4.5 M238 153 v-4.5",
  shadow: { cx: 150, cy: 230, rx: 92, ry: 7 },
};

// leg outline hanging from its joint, `width` at the top and `length` down to the paw
function leg(width, length) {
  const half = width / 2;
  return `M${-half} -14 C${-half} 4 -12 ${length - 18} -12 ${length - 9} C-12 ${length - 2} -7 ${length} 0 ${length} C9 ${length} 13 ${length - 3} 13 ${length - 9} C13 ${length - 18} ${half} 4 ${half} -14`;
}

export const LEGS = {
  front: leg(24, GROUND_Y - SHOULDER_NEAR[1]),
  frontFar: leg(22, GROUND_Y - SHOULDER_FAR[1]),
  back: leg(30, GROUND_Y - HIP_NEAR[1]),
  backFar: leg(28, GROUND_Y - HIP_FAR[1]),
};

// little toe lines at the bottom of a leg
export const toes = (length) => `M-3.5 ${length - 7} v5 M4.5 ${length - 7} v5`;

const STAND = {
  bodyRot: 0,
  bodyX: 0,
  bodyY: 0,
  stretch: 1,
  headX: 0,
  headY: 0,
  headRot: 0,
  earL: 0,
  earR: 0,
  tail: 0,
  fn: 0,
  ff: 0,
  bn: 0,
  bf: 0,
  sit: 0,
  eyes: 1,
  happy: 0,
  tongue: 0,
  mouth: 0,
  front: 0,
};

export const POSES = {
  stand: STAND,
  walk: { ...STAND, tail: -6, tongue: 1 },
  sit: { ...STAND, bodyRot: -24, bodyY: -2, headX: -10, headY: -6, tail: 34, sit: 1, tongue: 1 },
  peek: { ...STAND, headY: 4, earL: -6, earR: 6, tail: -20, front: 1, tongue: 1 },
  snug: { ...STAND, headY: 9, headRot: 4, earL: 3, earR: -3, tail: -20, front: 1, tongue: 0 },
  lie: {
    ...STAND,
    bodyRot: -5,
    bodyY: 22,
    headX: 12,
    headY: 40,
    headRot: 3,
    fn: -84,
    ff: -80,
    sit: 1,
    tail: 58,
    tongue: 0,
  },
  sleep: {
    ...STAND,
    bodyRot: -5,
    bodyY: 22,
    headX: 14,
    headY: 44,
    headRot: -8,
    fn: -84,
    ff: -80,
    sit: 1,
    tail: 64,
    eyes: 0,
    earL: 4,
    earR: -4,
  },
  settle: {
    ...STAND,
    bodyRot: -5,
    bodyY: 22,
    headX: 10,
    headY: 16,
    fn: -84,
    ff: -80,
    sit: 1,
    tail: 40,
    tongue: 1,
  },
  hop: {
    ...STAND,
    bodyRot: -9,
    stretch: 1.06,
    headY: -6,
    fn: -42,
    ff: -32,
    bn: 40,
    bf: 30,
    earL: -26,
    earR: 26,
    tail: -24,
    tongue: 1,
  },
  sniff: { ...STAND, bodyRot: 7, headX: 16, headY: 32, headRot: 9, tail: -14, fn: 6, ff: 4 },
  bow: {
    ...STAND,
    bodyRot: 15,
    bodyY: 2,
    headX: 14,
    headY: 30,
    fn: -58,
    ff: -52,
    tail: -32,
    happy: 1,
    tongue: 1,
  },
  beg: {
    ...STAND,
    bodyRot: -36,
    bodyY: -6,
    headX: -18,
    headY: -18,
    sit: 1,
    fn: -70,
    ff: -64,
    tail: 30,
    happy: 1,
    tongue: 1,
  },
};

const POSE_KEYS = Object.keys(STAND);

// live values that change every frame on top of the pose
export const STILL = {
  phase: 0,
  stride: 0,
  time: 0,
  wag: 0,
  gazeX: 0,
  gazeY: 0,
  blink: 0,
  ear: 0,
};

export function blendPose(from, to, t) {
  const out = { ...from };
  for (const key of POSE_KEYS) out[key] = from[key] + (to[key] - from[key]) * t;
  return out;
}

const r2 = (n) => Math.round(n * 100) / 100;
const rotate = (deg, [x, y]) => `rotate(${r2(deg)} ${x} ${y})`;

/**
 * Turns a pose plus the live motion state into svg transforms / opacities
 * for every part. `phase` is the walk cycle, `stride` how hard he's walking.
 */
export function rigTransforms(pose, live = STILL) {
  const swingA = Math.sin(live.phase);
  const swingB = Math.sin(live.phase + Math.PI);
  const reach = 20 + live.stride * 10;
  const bounce = (1 - Math.cos(live.phase * 2)) / 2;
  const walking = +(live.stride > 0.01);
  const breathe = Math.sin(live.time * 2.4) * (1 - walking);

  const bodyY = pose.bodyY - bounce * (2.5 + live.stride * 4) * walking + breathe * 0.6;
  const bodyRot = pose.bodyRot + Math.sin(live.phase) * 1.6 * walking;
  const counter = -pose.bodyRot;

  const wagAmp = 5 + live.wag * 17;
  const wagSpeed = 1.2 + live.wag * 2.6;
  const tail = pose.tail + Math.sin(live.time * wagSpeed * Math.PI * 2) * wagAmp;
  const headBob = (-(1 - Math.cos(live.phase * 2 - 0.7)) / 2) * (2 + live.stride * 3) * walking + breathe * 0.9;

  return {
    body: `translate(${r2(pose.bodyX)} ${r2(bodyY)}) ${rotate(bodyRot, HIP_TAIL)} translate(${HIP_TAIL[0]} 0) scale(${r2(pose.stretch)} 1) translate(${-HIP_TAIL[0]} 0)`,
    fn: `translate(${SHOULDER_NEAR[0]} ${SHOULDER_NEAR[1]}) rotate(${r2(pose.fn + counter + swingA * reach * walking)})`,
    ff: `translate(${SHOULDER_FAR[0]} ${SHOULDER_FAR[1]}) rotate(${r2(pose.ff + counter + swingB * reach * walking)})`,
    bn: `translate(${HIP_NEAR[0]} ${HIP_NEAR[1]}) rotate(${r2(pose.bn + swingB * reach * walking)})`,
    bf: `translate(${HIP_FAR[0]} ${HIP_FAR[1]}) rotate(${r2(pose.bf + swingA * reach * walking)})`,
    tail: rotate(tail, TAIL_BASE),
    haunch: `translate(0 ${r2(-(pose.bodyRot * 0.06))})`,
    head: `translate(${r2(pose.headX)} ${r2(pose.headY + headBob)}) ${rotate(pose.headRot + Math.sin(live.phase) * 1.4 * walking, HEAD_PIVOT)}`,
    earL: rotate(pose.earL + live.ear + Math.sin(live.phase * 2) * 4 * walking, EAR_L),
    earR: rotate(pose.earR - live.ear - Math.sin(live.phase * 2) * 4 * walking, EAR_R),
    eyes: `translate(${r2(live.gazeX * 3.4)} ${r2(live.gazeY * 2.6)})`,
    blink: `translate(0 ${r2(EYE_Y * live.blink * 0.92)}) scale(1 ${r2(1 - live.blink * 0.92)})`,
    openEyes: r2(Math.max(0, pose.eyes - pose.happy)),
    happyEyes: r2(Math.min(pose.happy, pose.eyes)),
    shutEyes: r2(1 - pose.eyes),
    tongue: r2(pose.tongue * (1 - pose.mouth)),
    mouth: r2(pose.mouth),
    backLegs: r2(1 - pose.sit),
    haunchOpacity: r2(pose.sit * (1 - pose.front)),
    side: r2(1 - pose.front),
    ledge: r2(pose.front),
    shadow: `translate(${r2(pose.bodyX * 0.6)} 0) scale(${r2(1 - bounce * 0.05 * walking)} 1)`,
    shadowOpacity: r2(0.12 * (1 - pose.front)),
  };
}

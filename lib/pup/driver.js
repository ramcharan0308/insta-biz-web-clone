import { EYE_Y, HEAD_PIVOT, POSES, STILL, VIEW_H, VIEW_W, blendPose, rigTransforms } from "@/lib/pup/rig";

// [data-p part, attribute, key in rigTransforms() output]
const BINDINGS = [
  ["root", "transform", "root"],
  ["shadow", "transform", "shadow"],
  ["shadow", "opacity", "shadowOpacity"],
  ["body", "transform", "body"],
  ["body", "opacity", "side"],
  ["bf", "transform", "bf"],
  ["bf", "opacity", "backLegs"],
  ["bn", "transform", "bn"],
  ["bn", "opacity", "backLegs"],
  ["ff", "transform", "ff"],
  ["fn", "transform", "fn"],
  ["tail", "transform", "tail"],
  ["haunch", "transform", "haunch"],
  ["haunch", "opacity", "haunchOpacity"],
  ["head", "transform", "head"],
  ["earL", "transform", "earL"],
  ["earR", "transform", "earR"],
  ["eyes", "transform", "eyes"],
  ["open", "opacity", "openEyes"],
  ["blink", "transform", "blink"],
  ["happy", "opacity", "happyEyes"],
  ["shut", "opacity", "shutEyes"],
  ["tongue", "opacity", "tongue"],
  ["mouth", "opacity", "mouth"],
  ["ledge", "opacity", "ledge"],
];

// frame-rate independent easing factor for a lag of `lag` seconds
const approach = (dt, lag) => 1 - Math.exp(-dt / lag);
const clamp = (value, min = -1, max = 1) => Math.max(min, Math.min(max, value));

// Drives a rendered <PupFigure> svg: eases towards a target pose and layers
// wagging, blinking, gaze, ear springs, hops and petting on top every tick.
export class PupDriver {
  constructor(svg, pose = "sit", facing = 1) {
    this.svg = svg;
    this.parts = new Map();
    this.written = new Map();
    this.live = { ...STILL };
    this.strideTarget = 0;
    this.wagTarget = 0.35;
    this.gazeTarget = { x: 0, y: 0 };
    this.tilt = 0;
    this.tiltTarget = 0;
    this.earVelocity = 0;
    this.nextBlink = 1.2;
    this.blinkAt = -1;
    this.mouthOpenUntil = 0;
    this.bounce = 0;
    this.bounceVelocity = 0;
    this.offset = 0;
    this.offsetTarget = 0;
    this.pet = 0;
    this.petTarget = 0;
    this.turnLag = 0.07;

    svg.querySelectorAll("[data-p]").forEach((el) => this.parts.set(el.dataset.p, el));
    this.pose = { ...POSES[pose] };
    this.target = this.pose;
    this.facing = facing;
    this.facingTarget = facing;
  }

  setPose(pose) {
    this.target = typeof pose === "string" ? POSES[pose] : pose;
  }

  face(dir, lag = 0.07) {
    this.facingTarget = dir;
    this.turnLag = lag;
  }

  get facingDir() {
    return this.facingTarget;
  }

  stride(amount) {
    this.strideTarget = clamp(amount, 0, 1);
  }

  advance(distance) {
    this.live.phase += (distance / 46) * Math.PI;
  }

  walkedTo(distance) {
    this.live.phase = (distance / 46) * Math.PI;
  }

  wag(amount) {
    this.wagTarget = clamp(amount, 0, 1);
  }

  cock(deg) {
    this.tiltTarget = deg;
  }

  lookAt(point) {
    if (!point) {
      this.gazeTarget = { x: 0, y: 0 };
      return;
    }
    const rect = this.svg.getBoundingClientRect();
    const eyeX = this.facingTarget > 0 ? HEAD_PIVOT[0] : VIEW_W - HEAD_PIVOT[0];
    const fromX = rect.left + (eyeX / VIEW_W) * rect.width;
    const fromY = rect.top + (EYE_Y / VIEW_H) * rect.height;
    const dx = point.x - fromX;
    const dy = point.y - fromY;
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, dist / 160);
    this.gazeTarget = {
      x: (dx / dist) * reach * this.facingTarget,
      y: (dy / dist) * reach,
    };
  }

  woof(now) {
    this.mouthOpenUntil = now + 0.34;
    this.bounceVelocity = -150;
    this.earVelocity += 260;
  }

  jolt(strength = 1) {
    this.earVelocity += 220 * strength;
  }

  hop(strength = 1) {
    this.bounceVelocity = -230 * strength;
    this.earVelocity += 200 * strength;
  }

  yawn(now, secs = 0.9) {
    this.mouthOpenUntil = now + secs;
  }

  // scoot sideways inside his own box (zoomies)
  dash(offset) {
    this.offsetTarget = offset;
  }

  petting(on) {
    this.petTarget = on ? 1 : 0;
  }

  reset() {
    this.offsetTarget = 0;
    this.tiltTarget = 0;
    this.petTarget = 0;
  }

  tick(dt, now) {
    dt = Math.min(dt, 0.05);
    const live = this.live;
    live.time = now;

    this.pose = blendPose(this.pose, this.target, approach(dt, 0.16));
    this.facing += (this.facingTarget - this.facing) * approach(dt, this.turnLag);

    live.stride += (this.strideTarget - live.stride) * approach(dt, 0.12);
    if (live.stride < 0.012 && this.strideTarget === 0) live.stride = 0;
    live.wag += (this.wagTarget - live.wag) * approach(dt, 0.4);
    live.gazeX += (this.gazeTarget.x - live.gazeX) * approach(dt, 0.07);
    live.gazeY += (this.gazeTarget.y - live.gazeY) * approach(dt, 0.07);
    this.tilt += (this.tiltTarget + live.gazeX * 3 - this.tilt) * approach(dt, 0.18);

    // ears and bounce are little damped springs
    this.earVelocity += (-150 * live.ear - 10 * this.earVelocity) * dt;
    live.ear = clamp(live.ear + this.earVelocity * dt, -28, 28);
    this.bounceVelocity += (-260 * this.bounce - 16 * this.bounceVelocity) * dt;
    this.bounce += this.bounceVelocity * dt;

    const lastOffset = this.offset;
    this.offset += (this.offsetTarget - this.offset) * approach(dt, 0.2);
    if (Math.abs(this.offsetTarget - this.offset) < 0.05) this.offset = this.offsetTarget;
    const dashed = Math.abs(this.offset - lastOffset);
    if (dashed) this.advance(dashed);
    const dashStride = dt > 0 ? Math.min(1, dashed / dt / 180) : 0;

    this.pet += (this.petTarget - this.pet) * approach(dt, 0.15);

    if (now > this.nextBlink && this.pose.eyes > 0.6) {
      this.blinkAt = now;
      this.nextBlink = now + 2.2 + Math.random() * 3.8;
      if (Math.random() < 0.18) this.nextBlink = now + 0.32;
    }
    const blink = (now - this.blinkAt) / 0.15;
    live.blink = blink >= 0 && blink <= 1 ? Math.sin(blink * Math.PI) : 0;

    const pose = {
      ...this.pose,
      headRot: this.pose.headRot + this.tilt,
      bodyY: this.pose.bodyY + this.bounce,
      headY: this.pose.headY + this.bounce * 1.15,
      mouth: now < this.mouthOpenUntil ? 1 : this.pose.mouth,
      happy: Math.max(this.pose.happy, this.pet),
    };
    const out = rigTransforms(pose, dashStride > live.stride ? { ...live, stride: dashStride } : live);

    // never let the flip scale hit zero mid-turn
    const flip = Math.abs(this.facing) < 0.02 ? 0.02 * Math.sign(this.facing || 1) : this.facing;
    const root = `translate(${this.offset.toFixed(1)} 0) translate(${VIEW_W / 2} 0) scale(${flip.toFixed(3)} 1) translate(${-VIEW_W / 2} 0)`;

    for (const [part, attr, key] of BINDINGS) {
      const el = this.parts.get(part);
      if (!el) continue;
      const value = key === "root" ? root : String(out[key]);
      const cacheKey = `${part}:${attr}`;
      if (this.written.get(cacheKey) !== value) {
        el.setAttribute(attr, value);
        this.written.set(cacheKey, value);
      }
    }
  }
}

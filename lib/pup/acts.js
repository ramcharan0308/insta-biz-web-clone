import { POSES } from "@/lib/pup/rig";

// Little scripted performances. Each takes the stage ({ pup, rest, facing, say, hearts })
// and a start time in seconds and returns a timeline of [time, (now) => void] cues.

const turnedAround = (facing) => (facing === 1 ? -1 : 1);

export const ACTS = {
  woof: ({ pup, say }, at) => [
    [at, (now) => { pup.woof(now); say("woof!"); }],
    [at + 0.42, (now) => { pup.woof(now); say("woof woof!"); }],
  ],

  spin: ({ pup, rest, facing, say }, at) => [
    [at, () => { pup.setPose("stand"); pup.hop(0.5); }],
    [at + 0.14, () => pup.face(turnedAround(facing))],
    [at + 0.38, () => pup.face(facing)],
    [at + 0.62, () => pup.face(turnedAround(facing))],
    [at + 0.86, () => { pup.face(facing); say("wheee!"); }],
    [at + 1.3, () => pup.setPose(rest)],
  ],

  beg: ({ pup, rest, say }, at) => [
    [at, () => { pup.setPose("beg"); pup.wag(1); say("treat, please?", 1.7); }],
    [at + 1.9, () => { pup.setPose(rest); pup.wag(0.7); }],
  ],

  bow: ({ pup, rest, say }, at) => [
    [at, () => { pup.setPose("bow"); pup.wag(1); say("play with me!"); }],
    [at + 0.55, () => pup.hop(0.45)],
    [at + 1.7, () => { pup.setPose(rest); pup.wag(0.7); }],
  ],

  hop: ({ pup, rest, say }, at) => [
    [at, () => { pup.setPose("hop"); pup.hop(1.1); say("boing!"); }],
    [at + 0.36, () => pup.setPose(rest)],
    [at + 0.62, () => { pup.setPose("hop"); pup.hop(0.8); }],
    [at + 0.98, () => pup.setPose(rest)],
  ],

  love: ({ pup, rest, say, hearts }, at) => [
    [at, () => {
      pup.setPose({ ...rest, happy: 1, tongue: 1 });
      pup.wag(1);
      hearts();
      say("I like you!", 1.5);
    }],
    [at + 1.9, () => { pup.setPose(rest); pup.wag(0.7); }],
  ],

  tilt: ({ pup, say }, at) => [
    [at, () => { pup.cock(-14); say("hm?"); }],
    [at + 0.8, () => pup.cock(12)],
    [at + 1.6, () => pup.cock(0)],
  ],

  sneeze: ({ pup, say }, at) => [
    [at, () => pup.cock(-8)],
    [at + 0.32, (now) => {
      pup.cock(10);
      pup.jolt(1.4);
      pup.hop(0.35);
      pup.yawn(now, 0.22);
      say("achoo!");
    }],
    [at + 0.8, () => pup.cock(0)],
  ],

  zoomies: ({ pup, rest, facing, say }, at) => [
    [at, () => { pup.setPose("walk"); pup.wag(1); say("zoomies!", 2); }],
    [at + 0.05, () => { pup.face(1); pup.dash(70); }],
    [at + 0.5, () => { pup.face(-1); pup.dash(-70); }],
    [at + 0.98, () => { pup.face(1); pup.dash(50); }],
    [at + 1.4, () => { pup.face(-1); pup.dash(-30); }],
    [at + 1.78, () => { pup.face(1); pup.dash(0); }],
    [at + 2.25, () => { pup.face(facing); pup.setPose(rest); pup.wag(0.7); }],
  ],

  // ducks out of sight behind the ledge, then pops back up
  peekaboo: ({ pup, say }, at) => [
    [at, () => pup.setPose({ ...POSES.peek, headY: 120 })],
    [at + 0.55, () => { pup.setPose("peek"); pup.jolt(1.2); say("peekaboo!"); }],
  ],

  wake: ({ pup, rest, say }, at) => [
    [at, (now) => { pup.setPose("settle"); pup.yawn(now, 0.9); say("*yaaawn*"); }],
    [at + 1.25, () => {
      pup.setPose({ ...POSES.settle, happy: 1 });
      pup.wag(0.8);
      say("five more minutes…", 1.6);
    }],
    [at + 3.1, () => { pup.setPose(rest); pup.wag(0); say("zzz", 2); }],
  ],
};

export function burstHearts(host, x, y) {
  for (let i = 0; i < 5; i++) {
    const heart = document.createElement("span");
    heart.className = "pup-heart";
    heart.textContent = "♥";
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    host.append(heart);

    const driftX = (Math.random() - 0.5) * 90;
    const rise = -70 - Math.random() * 60;
    heart
      .animate(
        [
          { transform: "translate(-50%, 0) scale(0.4)", opacity: 0 },
          { opacity: 1, offset: 0.2 },
          {
            transform: `translate(calc(-50% + ${driftX.toFixed(0)}px), ${rise.toFixed(0)}px) scale(1.1)`,
            opacity: 0,
          },
        ],
        {
          duration: 1150 + i * 110,
          delay: i * 80,
          easing: "cubic-bezier(.2,.7,.3,1)",
          fill: "backwards",
        },
      )
      .finished.then(
        () => heart.remove(),
        () => heart.remove(),
      );
  }
}

const TRICKS = ["woof", "spin", "beg", "bow", "hop", "love", "tilt", "sneeze"];
let bag = [];

// Shuffle-bag so tricks don't repeat until the bag runs out; a burst of
// quick clicks (streak of 4+) sets off the zoomies.
export function pickAct(last, streak) {
  if (streak >= 4) return "zoomies";
  if (!bag.length) bag = TRICKS.filter((name) => name !== last).sort(() => Math.random() - 0.5);
  return bag.pop();
}

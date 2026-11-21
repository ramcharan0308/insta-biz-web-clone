"use client";

import { useEffect, useRef } from "react";
import { cancelFrame, frame } from "framer-motion";
import PupFigure from "@/components/pup/PupFigure";
import { useReducedMotion } from "@/lib/media-query";
import { ACTS, burstHearts, pickAct } from "@/lib/pup/acts";
import { PupDriver } from "@/lib/pup/driver";
import { POSES } from "@/lib/pup/rig";

// a peeking or snuggled pup can't spin or beg, so he gets a smaller repertoire
const PEEK_ACTS = ["peekaboo", "woof", "tilt", "sneeze"];
const SNUG_ACTS = ["tilt", "love", "sneeze", "woof"];

const seconds = () => performance.now() / 1000;

// head-tilt that follows a slow sine while he's "listening"
const listeningTilt = (now) => {
  const wave = Math.sin(now * 0.9);
  return wave > 0.35 ? 13 : wave < -0.35 ? -10 : 0;
};

export default function PupBuddy({
  pose = "sit",
  facing = "right",
  act,
  label,
  className = "",
  style,
  asStop = false,
}) {
  const rootRef = useRef(null);
  const bubbleRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const root = rootRef.current;
    const bubble = bubbleRef.current;
    const dir = facing === "left" ? -1 : 1;
    const pup = new PupDriver(root.querySelector("svg"), pose, dir);
    pup.wag(0.6);

    let cues = [];
    let lastFrame = seconds();
    let idleSince = lastFrame;
    let bubbleUntil = 0;
    let pointer = null;
    let lastAct = null;
    let streak = 0;
    let lastClick = 0;

    const stage = {
      pup,
      rest: POSES[pose],
      facing: dir,
      say: (text, secs = 1.4) => {
        bubble.textContent = text;
        bubble.dataset.show = "true";
        bubbleUntil = seconds() + secs;
      },
      hearts: () => burstHearts(root, root.clientWidth * (dir > 0 ? 0.7 : 0.3), root.clientHeight * 0.25),
    };

    let playing = false;
    let playingUntil = 0;

    const update = () => {
      const now = seconds();
      const dt = Math.min(0.05, now - lastFrame);
      lastFrame = now;

      while (cues.length && cues[0][0] <= now) cues.shift()[1](now);

      if (playing !== now < playingUntil) {
        playing = !playing;
        root.toggleAttribute("data-playing", playing);
      }

      pup.lookAt(pointer && now - pointer.t < 3 ? pointer : null);
      if (act === "tilt" && !cues.length) pup.cock(listeningTilt(now));

      if (!cues.length && now - idleSince > 9) {
        idleSince = now;
        cues =
          Math.random() < 0.5
            ? ACTS.tilt(stage, now)
            : [
                [now, () => pup.wag(1)],
                [now + 2.2, () => pup.wag(0.6)],
              ];
      }

      if (bubble.dataset.show === "true" && now > bubbleUntil) bubble.dataset.show = "false";
      pup.tick(dt, now);
    };

    let running = false;
    const setRunning = (on) => {
      // the travelling pup stands in for page stops while the journey is live
      if (asStop && document.documentElement.dataset.pup) on = false;
      if (on === running) return;
      running = on;
      if (on) {
        lastFrame = seconds();
        frame.update(update, true);
      } else {
        cancelFrame(update);
      }
    };

    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    observer.observe(root);

    const onPointerMove = (event) => {
      if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY, t: seconds() };
    };

    const onClick = () => {
      const now = seconds();
      streak = now - lastClick < 0.7 ? streak + 1 : 1;
      lastClick = now;

      const pool = pose === "peek" ? PEEK_ACTS : pose === "snug" ? SNUG_ACTS : null;
      const fresh = pool?.filter((name) => name !== lastAct) ?? [];
      const name = pool ? fresh[Math.floor(Math.random() * fresh.length)] : pickAct(lastAct, streak);
      lastAct = name;

      pup.reset();
      cues = ACTS[name](stage, now);
      playingUntil = cues[cues.length - 1][0] + 0.4;
      idleSince = now;
    };

    const onPointerEnter = (event) => {
      if (event.pointerType !== "mouse") return;
      pup.petting(true);
      pup.wag(1);
    };

    const onPointerLeave = () => {
      pup.petting(false);
      pup.wag(0.6);
    };

    addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("click", onClick);
    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);

    return () => {
      setRunning(false);
      root.removeAttribute("data-playing");
      observer.disconnect();
      removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduced, pose, facing, act, asStop]);

  return (
    <div
      ref={rootRef}
      className={`pup-buddy ${className}`}
      style={style}
      data-live={reduced ? undefined : ""}
      data-facing={facing}
    >
      {/* remount on toggle so the driver's attribute writes don't linger */}
      <PupFigure key={String(reduced)} pose={pose} facing={facing} label={label} />
      <span ref={bubbleRef} aria-hidden="true" className="pup-bubble" data-show="false" />
    </div>
  );
}

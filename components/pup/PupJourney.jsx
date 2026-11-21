"use client";

import { useEffect, useRef } from "react";
import { cancelFrame, frame } from "framer-motion";
import PupFigure from "@/components/pup/PupFigure";
import { prefersReducedMotion } from "@/lib/media-query";
import { PAW_PATH } from "@/lib/paw";
import { ACTS, burstHearts, pickAct } from "@/lib/pup/acts";
import { PupDriver } from "@/lib/pup/driver";
import { POSES, VIEW_W } from "@/lib/pup/rig";
import {
  FOOT,
  LANE_BAND,
  PAGE_BAND,
  PEEK_FOOT_Y,
  boxFor,
  legLength,
  resolveHolds,
  restingScroll,
  routeAt,
} from "@/lib/pup/route";

// phones and short landscape screens: he peeks up from the bottom edge instead
const LANE_QUERY = "(max-width: 767px), (pointer: coarse) and (max-height: 519px)";
const LANE_SINK = FOOT.y - PEEK_FOOT_Y;
const TRAVEL_TRICKS = ["jump", "woof", "love", "sneeze"];
const FOCUSABLE = "a, button, input, textarea, select, summary";

const seconds = () => performance.now() / 1000;

const setData = (el, key, value) => {
  if (el.dataset[key] !== value) el.dataset[key] = value;
};

const pickOther = (list, last) => {
  const options = list.filter((item) => item !== last);
  return options[Math.floor(Math.random() * options.length)];
};

const listeningTilt = (now) => {
  const wave = Math.sin(now * 0.9);
  return wave > 0.35 ? 13 : wave < -0.35 ? -10 : 0;
};

function findStickyParent(el) {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    if (getComputedStyle(node).position === "sticky") return node;
  }
  return null;
}

// How a stop moves with scroll: with the page, or pinned for a while inside a sticky parent.
function trackFor(el, rect) {
  const sticky = findStickyParent(el);
  if (!sticky) return { kind: "page", top: rect.top + scrollY };

  const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
  const offset = rect.top - sticky.getBoundingClientRect().top;

  // measure where the sticky box sits when it isn't stuck
  const inline = sticky.style.position;
  sticky.style.position = "relative";
  const box = sticky.getBoundingClientRect();
  const parent = sticky.parentElement;
  const parentBottom =
    parent.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(parent).paddingBottom) || 0);
  sticky.style.position = inline;

  const from = box.top + scrollY - stickyTop;
  const to = parentBottom + scrollY - box.height - stickyTop;
  return to <= from
    ? { kind: "page", top: box.top + scrollY + offset }
    : { kind: "pin", top: stickyTop + offset, from, to };
}

// scroll range in which the stop sits inside `band` of the safe area
function holdRange(stop, safe, band) {
  if (stop.track.kind === "pin") return [stop.track.from, stop.track.to];

  const boxTop = stop.track.top + stop.box[1] * stop.s;
  const boxBottom = stop.track.top + stop.box[3] * stop.s;
  const mid = (boxTop + boxBottom) / 2;
  const height = safe.bottom - safe.top;

  let start = mid - (safe.top + band[1] * height);
  let end = mid - (safe.top + band[0] * height);
  start = Math.max(start, boxBottom - safe.bottom);
  end = Math.min(end, boxTop - safe.top);
  if (start > end) start = end = mid - (safe.top + height / 2);
  return [start, end];
}

// Reads every [data-pup-stop] (or, in lane mode, every scene) into stops and holds.
function measure(probe) {
  const lane = matchMedia(LANE_QUERY).matches;
  const viewW = document.documentElement.clientWidth;
  const viewH = probe.getBoundingClientRect().height || innerHeight;
  const headerH = document.getElementById("site-header")?.offsetHeight ?? 76;
  const bar = document.querySelector("[data-whatsapp-bar]");
  const safe = {
    left: 10,
    top: headerH + 10,
    right: viewW - 10,
    bottom: viewH - 10 - (bar?.getClientRects().length ? bar.getBoundingClientRect().height : 0),
  };
  const main = document.getElementById("main");

  const stops = [];
  const meta = [];
  const ranges = [];

  const addStop = (el) => {
    const rect = el.getBoundingClientRect();
    const pose = el.dataset.pose || "sit";
    const act = el.dataset.act ?? "";
    const base = rect.width / VIEW_W;
    const scale = act === "basket" || lane ? base : base * 1.12;
    const anchor = pose === "peek" ? { x: FOOT.x, y: PEEK_FOOT_Y } : FOOT;

    // grow around the feet, not the stop's top-left corner
    const track = trackFor(el, rect);
    track.top += anchor.y * (base - scale);
    const stop = {
      x: rect.left + anchor.x * (base - scale),
      track,
      s: scale,
      behind: el.dataset.behind === "true",
      sink: 0,
      box: boxFor(pose),
    };
    const scene = el.closest("[data-pup-scene]");
    stops.push(stop);
    meta.push({
      scene,
      pose,
      facing: el.dataset.facing === "left" ? -1 : 1,
      act,
      looks: scene ? [...scene.querySelectorAll("[data-pup-look]")] : [],
      track: act === "treadmill" ? (scene?.querySelector("[data-treadmill]") ?? null) : null,
    });

    let range = holdRange(stop, safe, lane ? LANE_BAND : PAGE_BAND);
    // move on before his scene scrolls up under the header
    if (!lane && scene && track.kind === "page" && act !== "basket" && act !== "peekaboo") {
      const height = safe.bottom - safe.top;
      const sceneLeaves = scene.getBoundingClientRect().top + scrollY - safe.top + height * 0.08;
      const fullyIn = track.top + stop.box[3] * stop.s - safe.bottom;
      if (range[1] > sceneLeaves) {
        const end = Math.max(sceneLeaves, fullyIn + height * 0.12);
        range = [Math.max(fullyIn, end - Math.max(range[1] - range[0], height * 0.2)), end];
      }
    }
    ranges.push(range);
  };

  const stopEls = [...document.querySelectorAll("[data-pup-stop]")].filter((el) => el.getClientRects().length);

  if (lane) {
    const laneEls = stopEls.filter((el) => el.dataset.lane === "true");
    const first = laneEls[0];
    const last = laneEls.length > 1 ? laneEls[laneEls.length - 1] : undefined;
    if (first) addStop(first);

    // in between he peeks up from alternating screen edges, one scene at a time
    const firstScene = meta[0]?.scene ?? null;
    const scenes = [...document.querySelectorAll("#main [data-pup-scene]")].filter(
      (scene) => scene !== firstScene && scene.getClientRects().length,
    );
    const scale = Math.min(0.62, Math.max(0.5, viewW / 650));
    const box = boxFor("peek");
    scenes.forEach((scene, i) => {
      const onLeft = i % 2 === 0;
      stops.push({
        x: onLeft ? safe.left + 2 - box[0] * scale : safe.right - 2 - box[2] * scale,
        track: { kind: "screen", top: 0 },
        s: scale,
        behind: false,
        sink: LANE_SINK,
        box,
      });
      meta.push({ scene, pose: "peek", facing: onLeft ? 1 : -1, act: "lane", looks: [], track: null });

      const rect = scene.getBoundingClientRect();
      const start = rect.top + scrollY - viewH * 0.42;
      const end = rect.bottom + scrollY - viewH * 0.58;
      ranges.push(start <= end ? [start, end] : [(start + end) / 2, (start + end) / 2]);
    });

    if (last) addStop(last);
  } else {
    stopEls.forEach(addStop);
  }

  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  const legs = stops.slice(1).map((stop, i) => legLength(stops[i], stop, viewH, lane));

  return {
    lane,
    stops,
    meta,
    holds: resolveHolds(ranges, legs, maxScroll),
    blend: viewH * 0.12,
    mainTop: main ? main.getBoundingClientRect().top + scrollY : 0,
  };
}

// only one journey may drive the page (strict mode and fast refresh mount twice)
let activeCleanup = null;

export default function PupJourney() {
  const layerRef = useRef(null);
  const actorRef = useRef(null);
  const bodyRef = useRef(null);
  const bubbleRef = useRef(null);
  const bubbleAtRef = useRef(null);
  const printsRef = useRef(null);
  const probeRef = useRef(null);

  useEffect(() => {
    let remeasureTimer;
    activeCleanup?.();

    const layer = layerRef.current;
    const actor = actorRef.current;
    const body = bodyRef.current;
    const bubble = bubbleRef.current;
    const bubbleAt = bubbleAtRef.current;
    const prints = [...printsRef.current.children];
    const probe = probeRef.current;
    const svg = body.querySelector("svg");
    const html = document.documentElement;
    const header = document.getElementById("site-header");

    let route = null;
    let pup = null;
    let live = false;
    let nextPrint = 0;

    let lastFrame = seconds();
    let lastScrollY = scrollY;
    let lastPos = null;
    let placed = null;
    // offset that eases away after a jump (remeasure, settle) so he never teleports
    const drift = { x: 0, y: 0, s: 0 };
    let stillFor = 0;
    let stopIndex = -1;
    let arrivedAt = 0;
    let lastActivity = 0;
    let cues = [];
    let lastLookAt = 0;
    let lookIndex = -1;
    let treadmillLeft = null;
    let treadmillStill = 0;
    let printLeg = -1;
    let printStep = 0;
    let nextFidget = 0;
    let lastScrollAt = seconds();
    let scrollDir = 1;
    let settling = false;
    let laneFollow = null;
    let lastBarY = 0;
    let laneWalked = 0;
    let anchorTop = 0;

    let bubbleUntil = 0;
    const say = (text, now, secs = 1.4) => {
      bubble.textContent = text;
      bubble.dataset.show = "true";
      bubbleUntil = now + secs;
    };

    let pointer = null;
    let lookTarget = null;

    const onPointerMove = (event) => {
      if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY, t: seconds() };
    };

    // cuePup({ look, say, secs }) from whatever scene he's sitting in
    const onCue = (event) => {
      const cue = event.detail;
      const scene = stopIndex >= 0 ? route?.meta[stopIndex]?.scene : null;
      if (!scene || (cue.look && !scene.contains(cue.look))) return;
      const now = seconds();
      if (cue.look) lookTarget = { el: cue.look, until: now + (cue.secs ?? 1.6) };
      if (cue.say) say(cue.say, now);
    };

    const onFocusIn = (event) => {
      const el = event.target;
      if (el instanceof HTMLElement && el.matches(FOCUSABLE)) lookTarget = { el, until: seconds() + 1.4 };
    };

    const barTop = () => {
      const bar = document.querySelector("[data-whatsapp-bar]");
      const rect = bar?.getClientRects().length ? bar.getBoundingClientRect() : null;
      return rect && rect.height ? rect.top : innerHeight - 6;
    };

    const safeArea = (lane) => {
      const viewW = html.clientWidth;
      const top = (header?.offsetHeight ?? 76) + 10;
      if (lane) return { left: 10, top, right: viewW - 10, bottom: barTop() + 40 };

      const bar = document.querySelector("[data-whatsapp-bar]");
      const barY = bar?.getClientRects().length ? bar.getBoundingClientRect().top : innerHeight;
      return { left: 10, top, right: viewW - 10, bottom: Math.min(innerHeight, barY) - 10 };
    };

    const place = (state, scroll) => {
      if (state.lane) {
        const barY = barTop();
        for (const stop of state.stops) {
          if (stop.track.kind === "screen") stop.track.top = barY - PEEK_FOOT_Y * stop.s;
        }
      }
      return routeAt(state.stops, state.holds, scroll, { safe: safeArea(state.lane), blend: state.blend });
    };

    const stageFor = (stop) => ({
      pup,
      rest: POSES[stop.pose],
      facing: stop.facing,
      say: (text, secs) => say(text, seconds(), secs),
      hearts: () =>
        placed &&
        burstHearts(
          layer,
          placed.x - FOOT.x * placed.s + (pup.facingDir > 0 ? 212 : VIEW_W - 212) * placed.s,
          placed.y - (FOOT.y - 40) * placed.s - anchorTop,
        ),
    });

    const arrive = (index, now) => {
      const stop = route.meta[index];
      cues = [];
      lookTarget = null;
      stopIndex = index;
      arrivedAt = now;
      lastActivity = now;
      treadmillLeft = null;
      pup.reset();
      pup.setPose(stop.pose);
      pup.face(stop.facing, 0.14);
      pup.stride(0);
      pup.wag(stop.act === "basket" ? 0.3 : 0.7);
      pup.jolt(0.4);
      nextFidget = now + 2.4;
    };

    const dropPrint = (step, x, y, scale, scroll, scrollDelta) => {
      // alternate front and back paw
      const odd = step % 2 === 1;
      const pawX = odd ? 186 : 110;
      const left = x - FOOT.x * scale;
      const top = y - FOOT.y * scale;
      const px = left + (pup.facingDir > 0 ? pawX : VIEW_W - pawX) * scale;
      const py = top + 226 * scale + scroll - route.mainTop + (odd ? -4 : 4) * scale;
      const angle = Math.atan2(y - lastPos.y + scrollDelta, x - lastPos.x) + Math.PI / 2;
      const size = 14 * Math.max(0.75, scale * 1.5);

      const print = prints[nextPrint++ % prints.length];
      print.style.transform = `translate(${(px - size / 2).toFixed(1)}px, ${(py - size / 2).toFixed(1)}px) rotate(${angle.toFixed(3)}rad)`;
      print.style.width = print.style.height = `${size.toFixed(1)}px`;
      print.animate(
        [{ opacity: 0 }, { opacity: 0.45, offset: 0.08 }, { opacity: 0.45, offset: 0.5 }, { opacity: 0 }],
        { duration: 2600, easing: "ease-out" },
      );
    };

    const update = () => {
      if (!route || !pup) return;

      const now = seconds();
      const dt = Math.min(0.05, now - lastFrame);
      lastFrame = now;

      const scroll = scrollY;
      const scrollDelta = scroll - lastScrollY;
      lastScrollY = scroll;
      if (Math.abs(scrollDelta) > 0.5) {
        lastScrollAt = now;
        scrollDir = scrollDelta > 0 ? 1 : -1;
      }

      while (cues.length && cues[0][0] <= now) cues.shift()[1](now);

      const scrollAt = now - lastScrollAt > 0.25 ? restingScroll(route.stops, route.holds, scroll) : scroll;
      const spot = place(route, scrollAt);
      const here = route.stops[spot.k];
      const next = spot.t > 0 ? route.stops[spot.k + 1] : here;
      const onScreenLeg = route.lane && here.track.kind === "screen" && next?.track.kind === "screen";

      const decay = Math.exp(-dt / 0.28);
      drift.x *= decay;
      drift.y *= decay;
      drift.s *= decay;
      if (Math.abs(drift.x) < 0.05 && Math.abs(drift.y) < 0.05) drift.x = drift.y = 0;

      const isSettling = scrollAt !== scroll;
      if (isSettling !== settling && lastPos && !onScreenLeg) {
        drift.x = lastPos.x - spot.x;
        drift.y = lastPos.y - spot.y;
      }
      settling = isSettling;

      const scale = spot.s + drift.s;
      let x = spot.x + drift.x;
      let y = spot.y + drift.y;
      const barY = route.lane ? barTop() : 0;
      let caughtUp = true;

      if (onScreenLeg) {
        // between lane peeks he rides along the bottom bar, easing after it
        laneFollow ||= lastPos ? { x: lastPos.x, y: lastPos.y - lastBarY } : { x, y: y - barY };
        const ease = 1 - Math.exp(-dt / 0.14);
        laneFollow.x += (x - laneFollow.x) * ease;
        laneFollow.y += (y - barY - laneFollow.y) * ease;
        caughtUp = Math.hypot(x - laneFollow.x, y - barY - laneFollow.y) < 1.5;
        x = laneFollow.x;
        y = barY + laneFollow.y;
      } else if (laneFollow) {
        drift.x = (lastPos?.x ?? x) - spot.x;
        drift.y = (lastPos?.y ?? y) - spot.y;
        x = spot.x + drift.x;
        y = spot.y + drift.y;
        laneFollow = null;
      }
      lastBarY = barY;

      placed = { ...spot, x, y, s: scale };
      setData(layer, "anchor", onScreenLeg ? "bottom" : "top");
      anchorTop = onScreenLeg ? layer.getBoundingClientRect().top : 0;

      const holding = spot.t === 0 && caughtUp;
      const k = spot.k;

      if (holding) {
        if (stopIndex !== k) arrive(k, now);
        const stop = route.meta[k];

        // walk on the spot in time with the treadmill belt
        if (stop.track && !cues.length) {
          const beltLeft = stop.track.getBoundingClientRect().left;
          const moved = treadmillLeft === null ? 0 : beltLeft - treadmillLeft;
          treadmillLeft = beltLeft;
          pup.walkedTo(-beltLeft / scale);
          if (Math.abs(moved) > 0.15) {
            treadmillStill = 0;
            pup.setPose("walk");
            pup.stride(1);
            pup.face(moved < 0 ? 1 : -1, 0.16);
          } else if ((treadmillStill += dt) > 0.25) {
            pup.setPose("stand");
            pup.stride(0);
          }
        }

        if (stop.act === "tilt" && !cues.length && now - arrivedAt > 1.2) pup.cock(listeningTilt(now));

        // asleep in the basket: the odd ear twitch or yawn
        if (stop.act === "basket" && !cues.length && now > nextFidget) {
          nextFidget = now + 4.5 + Math.random() * 3;
          if (Math.random() < 0.7) pup.jolt(0.55);
          else pup.yawn(now, 0.7);
        }

        // glance around at the scene's [data-pup-look] things, then back ahead
        const distracted = (lookTarget && lookTarget.until > now) || (pointer && now - pointer.t < 2.5);
        if (stop.looks.length && !distracted && now - arrivedAt > 0.8 && now - lastLookAt > 1.7) {
          lastLookAt = now;
          lookIndex = (lookIndex + 1) % (stop.looks.length + 1);
          if (lookIndex < stop.looks.length) lookTarget = { el: stop.looks[lookIndex], until: now + 1.4 };
        }

        if (Math.abs(scrollDelta) > 0.5) lastActivity = now;
        if (!cues.length && !stop.track && stop.act !== "basket" && now - lastActivity > 9) {
          lastActivity = now;
          cues =
            Math.random() < 0.55
              ? ACTS.tilt(stageFor(stop), now)
              : [
                  [now, () => pup.wag(1)],
                  [now + 2.4, () => pup.wag(0.7)],
                ];
        }
      } else {
        if (stopIndex !== -1) {
          stopIndex = -1;
          cues = [];
          pup?.reset();
        }

        const moved = lastPos ? Math.hypot(x - lastPos.x, y - lastPos.y) : 0;
        stillFor = moved > 0.25 ? 0 : stillFor + dt;

        let airborne = spot.airborne;
        if (route.lane && spot.t > 0) {
          const from = route.stops[k];
          const to = route.stops[k + 1];
          // popping out of / ducking into the bottom edge only hops in the scroll direction
          if (from.sink && spot.t < 0.22) airborne = scrollDir > 0;
          else if (to?.sink && spot.t > 0.78) airborne = scrollDir < 0;
        }

        if (airborne) {
          pup.setPose("hop");
          pup.stride(0);
        } else if (stillFor > 0.3) {
          pup.setPose("stand");
          pup.stride(0);
          if (stillFor > 2.6 && stillFor - dt <= 2.6) say("coming?", now);
        } else {
          pup.setPose("walk");
          pup.stride(1);
        }
        pup.walkedTo((onScreenLeg ? (laneWalked += moved) : spot.walked) / Math.max(0.05, scale));

        if (lastPos) {
          const dx = x - lastPos.x;
          if (Math.abs(dx) > 0.6 && Math.abs(dx) > Math.abs(y - lastPos.y) * 0.35) pup.face(dx > 0 ? 1 : -1, 0.16);
        }

        if (!route.lane) {
          const step = Math.floor(spot.walked / (34 * scale));
          if (printLeg === k && step !== printStep && !spot.airborne && lastPos) {
            dropPrint(step, x, y, scale, scroll, scrollDelta);
          }
          printLeg = k;
          printStep = step;
        }
      }

      lastPos = { x, y };

      route.meta.forEach((stop, i) => {
        if (!stop.scene) return;
        setData(stop.scene, "here", String(holding && i === k));
        setData(stop.scene, "visited", String(i <= k || (i === k + 1 && spot.t > 0.92)));
      });

      if (lookTarget && lookTarget.until > now) {
        const rect = lookTarget.el.getBoundingClientRect();
        pup.lookAt({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      } else if (pointer && now - pointer.t < 2.5) {
        pup.lookAt(pointer);
      } else {
        pup.lookAt(null);
      }

      actor.style.transform = `translate3d(${(x - FOOT.x * scale).toFixed(2)}px, ${(y - FOOT.y * scale - anchorTop).toFixed(2)}px, 0)`;
      body.style.transform = `scale(${scale.toFixed(4)})`;
      setData(layer, "front", String(spot.front));
      setData(actor, "holding", String(holding));

      if (bubble.dataset.show === "true") {
        if (now > bubbleUntil) bubble.dataset.show = "false";
        const bubbleX = (pup.facingDir > 0 ? 214 : VIEW_W - 214) * scale;
        bubbleAt.style.transform = `translate(${bubbleX.toFixed(1)}px, ${(30 * scale).toFixed(1)}px)`;
      }

      pup.tick(dt, now);
    };

    let clickStreak = 0;
    let lastClick = 0;
    let lastAct = null;

    const onClick = () => {
      if (!pup || !route) return;
      const now = seconds();
      clickStreak = now - lastClick < 0.7 ? clickStreak + 1 : 1;
      lastClick = now;
      lastActivity = now;

      // mid-journey he can only manage quick tricks on the move
      if (stopIndex < 0) {
        const stage = stageFor(route.meta[Math.max(0, placed?.k ?? 0)]);
        const trick = pickOther(TRAVEL_TRICKS, lastAct);
        lastAct = trick;
        if (trick === "jump") {
          cues = [
            [now, () => { pup.hop(1.35); stage.say(pickOther(["wheee!", "boing!", "yip!"], null)); }],
            [now + 0.5, () => pup.hop(0.7)],
          ];
        } else if (trick === "woof") {
          cues = [
            [now, (t) => { pup.woof(t); stage.say("woof!"); }],
            [now + 0.4, (t) => pup.woof(t)],
          ];
        } else if (trick === "love") {
          cues = [[now, () => { pup.wag(1); pup.hop(0.5); stage.hearts(); stage.say("I like you!"); }]];
        } else {
          cues = [[now, (t) => { pup.jolt(1.4); pup.hop(0.4); pup.yawn(t, 0.22); stage.say("achoo!"); }]];
        }
        return;
      }

      const stop = route.meta[stopIndex];
      let act;
      if (stop.track) act = pickOther(["woof", "hop", "love"], lastAct);
      else if (stop.act === "basket") act = pickOther(["tilt", "love", "sneeze", "woof"], lastAct);
      else if (stop.pose === "peek") act = pickOther(["peekaboo", "woof", "tilt", "sneeze"], lastAct);
      else {
        // no room to zoom about on the page, spin instead
        act = pickAct(lastAct, clickStreak);
        if (act === "zoomies") act = "spin";
      }
      if (act === "peekaboo" && cues.length) return;

      lastAct = act;
      pup.reset();
      cues = ACTS[act](stageFor(stop), now);
    };

    const onPointerEnter = (event) => {
      if (event.pointerType !== "mouse" || !pup || stopIndex < 0) return;
      pup.petting(true);
      pup.wag(1);
    };

    const onPointerLeave = () => {
      if (!pup) return;
      pup.petting(false);
      if (stopIndex >= 0) pup.wag(route?.meta[stopIndex]?.act === "basket" ? 0.3 : 0.7);
    };

    const start = () => {
      if (live || prefersReducedMotion()) return;
      const state = measure(probe);
      if (state.stops.length < 2) return;

      route = state;
      live = true;
      html.dataset.pup = state.lane ? "lane" : "live";
      layer.hidden = false;

      const first = state.meta[0];
      pup = new PupDriver(svg, first.pose, first.facing);
      lastScrollY = scrollY;
      lastPos = null;
      lastScrollAt = lastFrame = seconds();
      settling = false;
      laneFollow = null;

      const now = lastFrame;
      const spot = place(state, scrollY);
      if (spot.k === 0 && spot.t === 0 && first.act === "peekaboo") {
        // landing on the hero: duck, pop up, then say hi to the pups beside him
        stopIndex = 0;
        arrivedAt = now;
        const hidden = { ...POSES.peek, headY: 120 };
        const friends = first.scene?.querySelectorAll("[data-pup-friend]") ?? [];
        const firstFriend = friends[0];
        const lastFriend = friends[friends.length - 1];
        cues = [
          [now + 0.1, () => pup.setPose(hidden)],
          [now + 0.7, (t) => { pup.setPose("peek"); pup.jolt(1.2); say("peekaboo!", t, 1.6); }],
          [now + 1.5, (t) => { if (firstFriend) lookTarget = { el: firstFriend, until: t + 0.8 }; }],
          [now + 2.3, (t) => { if (lastFriend) lookTarget = { el: lastFriend, until: t + 0.8 }; }],
          [now + 3.1, () => { lookTarget = null; pup.wag(1); }],
        ];
      } else {
        stopIndex = -1;
      }

      addEventListener("pointermove", onPointerMove, { passive: true });
      addEventListener("pup:cue", onCue);
      addEventListener("focusin", onFocusIn);
      actor.addEventListener("click", onClick);
      actor.addEventListener("pointerenter", onPointerEnter);
      actor.addEventListener("pointerleave", onPointerLeave);
      frame.update(update, true);
    };

    const stop = () => {
      if (!live) return;
      live = false;
      cancelFrame(update);
      delete html.dataset.pup;
      layer.hidden = true;
      delete layer.dataset.anchor;
      anchorTop = 0;
      route?.meta.forEach(({ scene }) => {
        if (!scene) return;
        delete scene.dataset.here;
        delete scene.dataset.visited;
      });
      route = null;
      pup = null;
      stopIndex = -1;
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("pup:cue", onCue);
      removeEventListener("focusin", onFocusIn);
      actor.removeEventListener("click", onClick);
      actor.removeEventListener("pointerenter", onPointerEnter);
      actor.removeEventListener("pointerleave", onPointerLeave);
    };

    const remeasure = () => {
      clearTimeout(remeasureTimer);
      remeasureTimer = setTimeout(() => {
        if (!live || !route) return;
        const state = measure(probe);
        if (state.stops.length < 2) return stop();

        const was = placed;
        const laneChanged = state.lane !== route.lane;
        route = state;
        html.dataset.pup = state.lane ? "lane" : "live";
        if (laneChanged) stopIndex = -1;
        // keep him where he was and let the drift ease him into the new spot
        if (was) {
          const spot = place(state, scrollY);
          drift.x = was.x - spot.x;
          drift.y = was.y - spot.y;
          drift.s = was.s - spot.s;
        }
      }, 120);
    };

    const resizeObserver = new ResizeObserver(remeasure);
    resizeObserver.observe(document.body);
    addEventListener("resize", remeasure);
    addEventListener("load", remeasure);

    const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => (prefersReducedMotion() ? stop() : start());
    motionQuery.addEventListener("change", onMotionChange);

    start();
    document.fonts?.ready.then(remeasure);

    const cleanup = () => {
      stop();
      clearTimeout(remeasureTimer);
      resizeObserver.disconnect();
      removeEventListener("resize", remeasure);
      removeEventListener("load", remeasure);
      motionQuery.removeEventListener("change", onMotionChange);
      if (activeCleanup === cleanup) activeCleanup = null;
    };
    activeCleanup = cleanup;
    return cleanup;
  }, []);

  return (
    <>
      <div ref={probeRef} aria-hidden="true" className="pup-probe" />
      <div ref={printsRef} aria-hidden="true" className="pup-prints">
        {Array.from({ length: 24 }, (_, i) => (
          <svg key={i} viewBox="0 0 64 64">
            <path d={PAW_PATH} />
          </svg>
        ))}
      </div>
      <div ref={layerRef} aria-hidden="true" className="pup-layer" hidden data-front="true">
        <div ref={actorRef} className="pup-actor">
          <div ref={bodyRef} className="pup-actor__body">
            <PupFigure pose="peek" />
          </div>
          <span ref={bubbleAtRef} className="pup-bubble-at">
            <span ref={bubbleRef} className="pup-bubble" data-show="false" />
          </span>
        </div>
      </div>
    </>
  );
}

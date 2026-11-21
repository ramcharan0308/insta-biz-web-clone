"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PAW_PATH } from "@/lib/paw";
import { prefersReducedMotion } from "@/lib/media-query";
import Runner from "./Runner";

// [left %, top px, heading deg] for the trail of prints behind the runner
const PRINTS = [
  [18, 6, -76],
  [27, -4, -84],
  [36, 7, -72],
  [45, -3, -86],
  [54, 6, -74],
];

const SKIPPED_PATHS = /^\/(admin|api|media|_next)(\/|$)/;

// how far into the first-load css intro we are (Infinity once it has played out)
function introElapsed() {
  const rest = document
    .querySelector(".tp-curtain")
    ?.getAnimations()
    .find((animation) => animation.animationName === "tp-curtain-rest");

  return rest && rest.playState !== "finished" && typeof rest.currentTime === "number"
    ? rest.currentTime
    : Infinity;
}

export function curtainDown() {
  const state = document.querySelector(".tp-curtain")?.dataset.state;
  return (
    (state === "intro" && introElapsed() < 560) ||
    state === "covering" ||
    state === "covered" ||
    state === "snap"
  );
}

export default function RouteCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef(null);
  const pendingHref = useRef(null);
  const coveredAt = useRef(0);
  const timers = useRef([]);
  const lastPathname = useRef(pathname);
  const fromKeyboard = useRef(false);
  const liftRef = useRef(() => {});

  useEffect(() => {
    const curtain = curtainRef.current;
    const root = document.documentElement;

    const setState = (state) => {
      curtain.dataset.state = state;
      if (state === "idle") delete root.dataset.curtain;
      else root.dataset.curtain = state;
    };
    const clearTimers = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    const lift = () => {
      const { state } = curtain.dataset;
      if (state === "idle" || state === "lifting") return;

      clearTimers();
      pendingHref.current = null;
      setState("lifting");
      dispatchEvent(new Event("tp:arrived"));
      if (fromKeyboard.current) {
        fromKeyboard.current = false;
        document.getElementById("main")?.focus({ preventScroll: true });
      }
      later(() => setState("idle"), 460);
    };

    const cover = () => {
      setState("covered");
      coveredAt.current = performance.now();
    };

    const go = (href) => {
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname && url.search === location.search) {
        pendingHref.current = null;
        scrollTo({ top: 0, behavior: "instant" });
        later(lift, 120);
        return;
      }
      router.push(url.pathname + url.search + url.hash);
      // never leave the curtain down if the route hangs
      later(lift, 6000);
    };

    const onClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target?.closest?.("a[href]");
      if (
        !link ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download") ||
        link.dataset.noCurtain !== undefined
      ) {
        return;
      }

      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || SKIPPED_PATHS.test(url.pathname)) return;
      // in-page anchors and filter changes stay put
      if (url.pathname === location.pathname && (url.hash || url.search !== location.search)) return;
      if (prefersReducedMotion()) return;

      event.preventDefault();
      event.stopPropagation();
      fromKeyboard.current = event.detail === 0;
      router.prefetch(url.pathname + url.search);
      dispatchEvent(new Event("tp:navigate"));

      const { state } = curtain.dataset;
      pendingHref.current = url.href;

      if (state === "covered" || state === "snap") {
        go(url.href);
        return;
      }
      // still falling: whichever link was clicked last wins once it lands
      if (state === "covering") return;

      clearTimers();
      if (state === "intro" && introElapsed() < 1080) {
        cover();
        go(url.href);
        return;
      }
      setState("covering");
      later(() => {
        cover();
        if (pendingHref.current) go(pendingHref.current);
      }, 300);
    };

    const onPopState = () => {
      if (prefersReducedMotion() || location.pathname === lastPathname.current) return;
      clearTimers();
      setState("snap");
      coveredAt.current = performance.now();
      later(lift, 1400);
    };

    const onPageShow = (event) => {
      if (!event.persisted) return;
      clearTimers();
      setState("idle");
    };

    if (curtain.dataset.state === "intro") {
      const elapsed = introElapsed();
      later(() => dispatchEvent(new Event("tp:arrived")), Math.max(0, 560 - elapsed));
      later(() => curtain.dataset.state === "intro" && setState("idle"), Math.max(0, 1080 - elapsed));
    }
    if (prefersReducedMotion()) setState("idle");

    addEventListener("click", onClick, true);
    addEventListener("popstate", onPopState);
    addEventListener("pageshow", onPageShow);
    liftRef.current = lift;

    return () => {
      clearTimers();
      delete root.dataset.curtain;
      removeEventListener("click", onClick, true);
      removeEventListener("popstate", onPopState);
      removeEventListener("pageshow", onPageShow);
    };
  }, [router]);

  useEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;

    const state = curtainRef.current?.dataset.state;
    if (state !== "covered" && state !== "snap" && state !== "covering") return;

    // keep it down a beat so the new page never flashes in
    const wait = state === "covering" ? 340 : Math.max(0, 140 - (performance.now() - coveredAt.current));
    const timer = setTimeout(() => requestAnimationFrame(() => liftRef.current()), wait);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <div ref={curtainRef} className="tp-curtain" data-state="intro" aria-hidden>
      <div className="tp-curtain__blanket">
        <svg className="tp-curtain__edge tp-curtain__edge--top" width="100%" height="40" preserveAspectRatio="none">
          <defs>
            <pattern id="tp-curtain-scallop" width="76" height="40" patternUnits="userSpaceOnUse">
              <path d="M0 40V27A38 25 0 0 1 76 27V40Z" fill="#fbe3b4" />
              <path d="M0 27A38 25 0 0 1 76 27" fill="none" stroke="#2a170e" strokeWidth="3" />
              <path
                d="M11 33A27 19 0 0 1 65 33"
                fill="none"
                stroke="#2a170e"
                strokeWidth="1.6"
                strokeDasharray="3.5 5.5"
                strokeLinecap="round"
                opacity=".42"
              />
            </pattern>
          </defs>
          <rect width="100%" height="40" fill="url(#tp-curtain-scallop)" />
        </svg>
        <div className="tp-curtain__stage">
          <div className="tp-curtain__prints">
            {PRINTS.map(([left, top, heading], i) => (
              <svg
                key={i}
                viewBox="0 0 64 64"
                className="tp-curtain__print"
                style={{
                  left: `${left}%`,
                  top: `${top}px`,
                  rotate: `${heading + 90}deg`,
                  animationDelay: `${0.16 + 0.12 * i}s`,
                }}
              >
                <path d={PAW_PATH} />
              </svg>
            ))}
          </div>
          <div className="tp-curtain__runner">
            <Runner />
          </div>
          <p className="tp-curtain__note font-scrawl">every puppy is family</p>
        </div>
        <svg className="tp-curtain__edge tp-curtain__edge--bottom" width="100%" height="40" preserveAspectRatio="none">
          <rect width="100%" height="40" fill="url(#tp-curtain-scallop)" />
        </svg>
      </div>
    </div>
  );
}

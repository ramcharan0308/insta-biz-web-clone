"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { cancelFrame, frame } from "framer-motion";
import { prefersReducedMotion, useReducedMotion } from "@/lib/media-query";

let lenis = null;

function findTarget(hash) {
  const id = decodeURIComponent(hash.slice(1));
  // first match that is actually rendered (mobile and desktop copies can share an id)
  return [...document.querySelectorAll(`[id="${CSS.escape(id)}"]`)].find((el) => el.getClientRects().length);
}

export default function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    const onClick = (event) => {
      if (
        event.defaultPrevented ||
        event.detail === 0 ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target?.closest?.("a[href*='#']");
      if (!link || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href, location.href);
      if (
        url.origin !== location.origin ||
        url.pathname !== location.pathname ||
        url.search !== location.search ||
        url.hash.length < 2
      ) {
        return;
      }

      const target = findTarget(url.hash);
      if (!target) return;

      event.preventDefault();
      if (lenis) lenis.scrollTo(target);
      else target.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth" });
      history.pushState(null, "", url.hash);
    };

    addEventListener("click", onClick);
    return () => removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    const instance = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      wheelMultiplier: 0.85,
      prevent: (node) => !!node.closest?.("dialog, [data-lenis-prevent]"),
      // leave the wheel alone while something has locked the page
      virtualScroll: () => getComputedStyle(root).overflowY !== "hidden",
    });
    lenis = instance;

    // drop any leftover momentum when the page changes under us
    const settle = () => instance.scrollTo(instance.actualScroll, { immediate: true });
    addEventListener("tp:navigate", settle);
    addEventListener("popstate", settle);

    const tick = ({ timestamp }) => instance.raf(timestamp);
    frame.read(tick, true);

    return () => {
      cancelFrame(tick);
      removeEventListener("tp:navigate", settle);
      removeEventListener("popstate", settle);
      instance.destroy();
      lenis = null;
    };
  }, [reduced]);

  return null;
}

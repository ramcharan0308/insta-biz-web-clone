"use client";

import { useEffect, useRef } from "react";
import { curtainDown } from "@/components/layout/RouteCurtain";
import { prefersReducedMotion } from "@/lib/media-query";

const PENDING = "[data-reveal]:not([data-revealed])";

const markRevealed = (el) => (el.dataset.revealed = "true");

export default function RevealScope({ children, className, ...rest }) {
  const scopeRef = useRef(null);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (prefersReducedMotion()) {
      const revealAll = () => scope.querySelectorAll(PENDING).forEach(markRevealed);
      revealAll();
      const mutations = new MutationObserver(revealAll);
      mutations.observe(scope, { childList: true, subtree: true });
      return () => mutations.disconnect();
    }

    // things that came into view while the curtain was still down
    const held = new Set();

    const reveal = (el) => {
      markRevealed(el);
      observer.unobserve(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (curtainDown()) held.add(entry.target);
          else reveal(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    const watch = (el) => {
      if (el.dataset.armed) {
        observer.observe(el);
        return;
      }
      // already on screen with nothing covering it: show it straight away
      const box = el.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0 && !curtainDown()) {
        markRevealed(el);
        return;
      }
      el.dataset.armed = "true";
      observer.observe(el);
    };

    scope.querySelectorAll(PENDING).forEach(watch);
    const mutations = new MutationObserver(() => scope.querySelectorAll(PENDING).forEach(watch));
    mutations.observe(scope, { childList: true, subtree: true });

    const releaseHeld = () => {
      held.forEach(reveal);
      held.clear();
    };
    addEventListener("tp:arrived", releaseHeld);

    // safety net in case tp:arrived fired before we were listening
    let timer;
    const waitForCurtain = () => {
      if (curtainDown()) timer = setTimeout(waitForCurtain, 400);
      else releaseHeld();
    };
    timer = setTimeout(waitForCurtain, 1600);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mutations.disconnect();
      removeEventListener("tp:arrived", releaseHeld);
    };
  }, []);

  return (
    <div ref={scopeRef} className={className} {...rest}>
      {children}
    </div>
  );
}

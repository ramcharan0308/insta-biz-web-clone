"use client";

import { useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeTo(query) {
  return (onChange) => {
    const list = matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

// plain check for event handlers and effects
export const prefersReducedMotion = () => matchMedia(REDUCED).matches;

// server snapshot assumes reduced motion so nothing animates before hydration
export function useReducedMotion() {
  return useSyncExternalStore(subscribeTo(REDUCED), () => matchMedia(REDUCED).matches, () => true);
}

export function useMediaQuery(query) {
  return useSyncExternalStore(subscribeTo(query), () => matchMedia(query).matches, () => false);
}

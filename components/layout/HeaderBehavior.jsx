"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function HeaderBehavior({ children }) {
  const headerRef = useRef(null);
  const isHome = usePathname() === "/";

  useEffect(() => {
    const header = headerRef.current;
    let lastY = scrollY;
    let queued = false;

    const update = () => {
      const y = scrollY;
      header.dataset.scrolled = y > 8 ? "true" : "false";
      // ignore tiny jitters, hide only once we're past the hero
      if (Math.abs(y - lastY) > 6) {
        header.dataset.hidden = y > lastY && y > 220 ? "true" : "false";
        lastY = y;
      }
      queued = false;
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    const reveal = () => (header.dataset.hidden = "false");

    update();
    addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", reveal);
    return () => {
      removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", reveal);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      id="site-header"
      data-scrolled="false"
      data-hidden="false"
      data-home={isHome || undefined}
      className="tp-header fixed inset-x-0 top-0 z-50"
    >
      {children}
    </header>
  );
}

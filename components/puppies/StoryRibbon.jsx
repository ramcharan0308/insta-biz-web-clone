"use client";

import { useRef } from "react";
import { m, useScroll } from "framer-motion";

// the ribbon down the side of a puppy's story fills in as you read
export default function StoryRibbon() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end end"] });

  return (
    <div ref={ref} aria-hidden className="tp-ribbon">
      <div className="tp-ribbon__track">
        <m.span className="tp-ribbon__band" style={{ scaleY: scrollYProgress }} />
      </div>
    </div>
  );
}

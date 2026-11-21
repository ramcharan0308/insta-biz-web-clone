"use client";

import { LazyMotion, MotionConfig, domMax } from "framer-motion";

// domMax because the photo viewer drags
export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

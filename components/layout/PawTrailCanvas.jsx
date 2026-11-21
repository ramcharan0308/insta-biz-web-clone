"use client";

import { useEffect, useRef } from "react";
import { PAW_PATH } from "@/lib/paw";
import { useReducedMotion } from "@/lib/media-query";

const STRIDE = 46;
const MAX_PRINTS = 14;
const LIFETIME = 1000;
const FADE_FROM = 600;

export default function PawTrailCanvas() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const paw = new Path2D(PAW_PATH);
    const prints = [];
    let dpr = 1;
    let frameId = 0;
    let drawing = false;
    let lastX = NaN;
    let lastY = NaN;
    let travelled = 0;
    let side = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };
    resize();

    const draw = (now) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = prints.length - 1; i >= 0; i--) {
        const print = prints[i];
        const age = now - print.born;
        if (age > LIFETIME) {
          prints.splice(i, 1);
          continue;
        }
        const life = age < FADE_FROM ? 1 : 1 - (age - FADE_FROM) / (LIFETIME - FADE_FROM);
        ctx.globalAlpha = 0.42 * life * life;
        ctx.setTransform(0.27 * dpr, 0, 0, 0.27 * dpr, print.x * dpr, print.y * dpr);
        ctx.rotate(print.angle);
        ctx.translate(-32, -34);
        ctx.fillStyle = "#c2622b";
        ctx.fill(paw);
      }

      if (prints.length) frameId = requestAnimationFrame(draw);
      else drawing = false;
    };

    const onPointerMove = (event) => {
      if (event.pointerType !== "mouse") return;
      if (Number.isNaN(lastX)) {
        lastX = event.clientX;
        lastY = event.clientY;
        return;
      }

      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      travelled += Math.hypot(dx, dy);

      if (travelled >= STRIDE) {
        travelled = 0;
        const angle = Math.atan2(dy, dx) + Math.PI / 2;
        // alternate left and right feet
        side = -side;
        const offset = 7 * side;
        prints.push({
          x: event.clientX + Math.cos(angle) * offset + 14,
          y: event.clientY + Math.sin(angle) * offset + 16,
          angle,
          born: performance.now(),
        });
        if (prints.length > MAX_PRINTS) prints.shift();
        if (!drawing) {
          drawing = true;
          frameId = requestAnimationFrame(draw);
        }
      }

      lastX = event.clientX;
      lastY = event.clientY;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frameId);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[70] size-full" />;
}

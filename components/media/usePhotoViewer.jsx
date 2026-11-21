"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import Media from "./Media";

// widest the photo can render inside the dialog, so we ask for the right size
const fitWidth = (media) =>
  Math.ceil(Math.min(innerWidth, Math.max(1, innerHeight - 150) * (media.width / media.height)));

const slide = {
  enter: (dir) => ({ opacity: 0, x: dir * 70, rotate: dir * 5, scale: 0.92 }),
  center: {
    opacity: 1,
    x: 0,
    rotate: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 26 },
  },
  exit: (dir) => ({
    opacity: 0,
    x: dir * -70,
    rotate: dir * -5,
    scale: 0.92,
    transition: { duration: 0.22 },
  }),
};

/**
 * Shows the already-cached page-size image straight away, then swaps in the
 * sharp full-size one once it has decoded.
 */
export function ViewerImage({ media, pageSizes, quality = 75 }) {
  const [sharp, setSharp] = useState(false);

  return (
    <>
      <Media
        media={media}
        sizes={pageSizes}
        quality={quality}
        alt=""
        eager
        className={sharp ? "tp-viewer__first tp-viewer__first--done" : "tp-viewer__first"}
        style={{ objectFit: "contain", objectPosition: "50% 50%", backgroundColor: "transparent" }}
      />
      <Image
        src={media.url}
        alt={media.alt}
        fill
        sizes={`${fitWidth(media)}px`}
        quality={quality}
        loading="eager"
        className="tp-viewer__sharp object-contain"
        data-sharp={sharp || undefined}
        onLoad={(e) => {
          e.currentTarget
            .decode()
            .catch(() => {})
            .then(() => setSharp(true));
        }}
      />
    </>
  );
}

// Warms up the photos either side of the current one.
export function PreloadNeighbours({ photos, at, quality = 75 }) {
  const count = photos.length;
  if (count < 2) return null;

  const around = [...new Set([(at - 1 + count) % count, (at + 1) % count])];

  return (
    <span aria-hidden className="sr-only">
      {around
        .filter((i) => photos[i].kind === "image")
        .map((i) => (
          <Image
            key={photos[i].id}
            src={photos[i].url}
            alt=""
            fill
            sizes={`${fitWidth(photos[i])}px`}
            quality={quality}
            loading="eager"
          />
        ))}
    </span>
  );
}

/**
 * Full-screen photo dialog with swipe, arrow keys and prev/next buttons.
 * Returns `open(index)` and the `viewer` element to drop into the page.
 */
export function usePhotoViewer(photos, pageSizes) {
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const count = photos.length;

  const wrap = useCallback((i) => ((i % count) + count) % count, [count]);

  const go = useCallback(
    (to, dir) => {
      setDirection(dir);
      setIndex(wrap(to));
    },
    [wrap],
  );

  useEffect(() => {
    if (index === null) return;

    const onKey = (e) => {
      if (e.key === "ArrowRight") go(index + 1, 1);
      if (e.key === "ArrowLeft") go(index - 1, -1);
    };

    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [index, go]);

  const current = index === null ? null : photos[index];

  const open = (i) => {
    setDirection(1);
    setIndex(i);
    dialogRef.current?.showModal();
  };

  const viewer = (
    <dialog
      ref={dialogRef}
      aria-label="Photo viewer"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-cocoa/95 p-0 text-milk backdrop:bg-cocoa/70"
      onClose={() => setIndex(null)}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
      data-lenis-prevent
    >
      {current && index !== null && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <p className="font-scrawl text-lg">
              {index + 1} / {count}
              {current.caption ? ` — ${current.caption}` : ""}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-11 rounded-full bg-milk px-5 font-semibold text-cocoa"
            >
              Close
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={direction}>
              <m.div
                key={current.id}
                custom={direction}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0 touch-pan-y"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(index + 1, 1);
                  else if (info.offset.x > 80) go(index - 1, -1);
                }}
              >
                <ViewerImage media={current} pageSizes={pageSizes} />
              </m.div>
            </AnimatePresence>
            <PreloadNeighbours photos={photos} at={index} />
          </div>

          <div className="flex justify-center gap-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
            <button
              type="button"
              onClick={() => go(index - 1, -1)}
              className="h-12 rounded-full border-2 border-milk px-6 font-semibold"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => go(index + 1, 1)}
              className="h-12 rounded-full bg-honey px-6 font-semibold text-cocoa"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </dialog>
  );

  return { open, viewer };
}

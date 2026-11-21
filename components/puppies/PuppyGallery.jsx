"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import Media from "@/components/media/Media";
import { PreloadNeighbours, ViewerImage } from "@/components/media/usePhotoViewer";

const PAGE_SIZES = "(min-width: 1024px) 55vw, 92vw";
const STEP_BUTTON =
  "grid size-12 place-items-center rounded-full border-2 border-cocoa bg-milk/95 text-xl font-bold";

// The puppy's photos as a storybook page that turns, plus a full-screen dialog.
export default function PuppyGallery({ name, media }) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [viewing, setViewing] = useState(false);
  const dialogRef = useRef(null);

  const count = media.length;
  const item = media[current];

  const goTo = useCallback(
    (index) => {
      setDirection(index > current ? 1 : -1);
      setCurrent(((index % count) + count) % count);
    },
    [current, count],
  );

  useEffect(() => {
    if (!viewing) return;
    const onKey = (event) => {
      if (event.key === "ArrowRight") goTo(current + 1);
      if (event.key === "ArrowLeft") goTo(current - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [viewing, current, goTo]);

  if (!item) return null;

  const describe = (index) =>
    `${name}, ${media[index].kind === "video" ? "video" : "photo"} ${index + 1} of ${count}`;

  const openViewer = () => {
    dialogRef.current?.showModal();
    setViewing(true);
  };

  return (
    <div>
      <div className="tp-storypage relative aspect-[4/5] md:aspect-[5/6]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <m.button
            key={item.id}
            type="button"
            custom={direction}
            className="absolute inset-0 block size-full"
            initial={{
              clipPath: direction > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
              rotateY: -14 * direction,
              transformPerspective: 1400,
            }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", rotateY: 0 }}
            exit={{ opacity: 0.4, scale: 0.97 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: direction > 0 ? "0% 50%" : "100% 50%" }}
            onClick={openViewer}
            aria-label={`Open ${describe(current)} full screen`}
          >
            {item.kind === "video" ? (
              <video
                src={item.url}
                poster={item.poster?.url}
                className="size-full object-cover"
                muted
                loop
                playsInline
                autoPlay
                aria-label={item.alt}
              />
            ) : (
              <Media media={item} sizes={PAGE_SIZES} preload={current === 0} quality={85} />
            )}
          </m.button>
        </AnimatePresence>

        {count > 1 && (
          <div className="absolute inset-x-4 bottom-4 flex justify-between">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              className={STEP_BUTTON}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <span className="self-center rounded-full bg-cocoa/80 px-3 py-1 text-sm font-semibold text-milk">
              {current + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              className={STEP_BUTTON}
              aria-label="Next photo"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <ul
          className="mt-3 flex gap-3 overflow-x-auto px-1 pb-2 pt-2 [scrollbar-width:thin]"
          aria-label={`All photos of ${name}`}
        >
          {media.map((thumb, index) => {
            const still = thumb.kind === "video" ? thumb.poster : thumb;
            return (
              <li key={thumb.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={describe(index)}
                  aria-current={index === current}
                  className={`relative block h-24 w-20 overflow-hidden rounded-[0.9rem] border-[3px] transition-transform duration-300 md:h-28 md:w-24 ${
                    index === current
                      ? "-rotate-3 -translate-y-1 border-toffee-deep"
                      : "border-cocoa/30 hover:-rotate-2 hover:border-cocoa"
                  }`}
                >
                  {still && <Media media={still} sizes="96px" alt="" />}
                  {thumb.kind === "video" && (
                    <span className="absolute inset-0 grid place-items-center bg-cocoa/30 text-lg text-milk">
                      ▶
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`${name} photos`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-cocoa/95 p-0 text-milk backdrop:bg-cocoa/70"
        onClose={() => setViewing(false)}
        onClick={(event) => event.target === dialogRef.current && dialogRef.current?.close()}
        data-lenis-prevent
      >
        {viewing && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <p className="font-scrawl text-lg">{describe(current)}</p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="h-11 rounded-full bg-milk px-5 font-semibold text-cocoa"
              >
                Close
              </button>
            </div>
            <div className="relative flex-1 touch-pan-y">
              <m.div
                key={item.id}
                className="absolute inset-0"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) goTo(current + 1);
                  else if (info.offset.x > 80) goTo(current - 1);
                }}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {item.kind === "video" ? (
                  <video
                    src={item.url}
                    poster={item.poster?.url}
                    controls
                    autoPlay
                    playsInline
                    className="size-full object-contain"
                  />
                ) : (
                  <ViewerImage media={item} pageSizes={PAGE_SIZES} quality={85} />
                )}
              </m.div>
              <PreloadNeighbours photos={media} at={current} quality={85} />
            </div>
            {count > 1 && (
              <div className="flex justify-center gap-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
                <button
                  type="button"
                  onClick={() => goTo(current - 1)}
                  className="h-12 rounded-full border-2 border-milk px-6 font-semibold"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => goTo(current + 1)}
                  className="h-12 rounded-full bg-honey px-6 font-semibold text-cocoa"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { m, useScroll, useSpring, useTransform } from "framer-motion";
import Media from "@/components/media/Media";
import PawIcon from "@/components/PawIcon";
import PupStop from "@/components/pup/PupStop";
import { useReducedMotion } from "@/lib/media-query";
import { cuePup } from "@/lib/pup/cue";
import Scene from "./Scene";

const STATUS_LABELS = {
  available: "Available",
  reserved: "Reserved",
  rehomed: "Gone home",
};

const DOOR_COLOURS = ["#a24a1a", "#5a3a28", "#d4893f", "#b8644a", "#7a4a2e"];

function Door({ pup, index, sizes }) {
  const hasVideo = pup.media.some((item) => item.kind === "video");

  return (
    <Link
      href={`/puppies/${pup.slug}`}
      className="tp-door__link"
      style={{ "--door": DOOR_COLOURS[index % DOOR_COLOURS.length] }}
    >
      <span className="tp-door__plate">
        <span className="font-plush tp-door__name">{pup.displayName}</span>
        <span className="tp-door__meta">
          {pup.name ? `${pup.breed}, ` : ""}
          {pup.genderLabel.toLowerCase()}
          {pup.age ? `, ${pup.age}` : ""}
          {hasVideo ? ", with video" : ""}
        </span>
      </span>
      <span className="tp-door__frame">
        <span className="tp-door__room">{pup.cover && <Media media={pup.cover} sizes={sizes} />}</span>
        <span aria-hidden className="tp-door__way">
          <span className="tp-door__leaf">
            <PawIcon className="tp-door__peephole" />
            <span className="tp-door__knob" />
          </span>
        </span>
        <span className="tp-door__tag font-scrawl">{STATUS_LABELS[pup.status]}</span>
      </span>
    </Link>
  );
}

// A hallway of doors. On wide screens the section pins and scrolling walks the
// pup along the hall, each door swinging open as it passes him.
export default function Meet({ section, puppies, tone }) {
  const rangeRef = useRef(null);
  const trackRef = useRef(null);
  const hallRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [travel, setTravel] = useState(0);
  const [pinned, setPinned] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const wide = matchMedia("(min-width: 1024px)").matches;
      setPinned(wide && !reducedMotion);

      const track = trackRef.current;
      const hall = hallRef.current;
      if (hall && track && wide && !reducedMotion) {
        // size the doors so a whole door plus its name plate fits under the heading
        const stage = hall.parentElement;
        const head = stage.querySelector(".tp-meet__head");
        const headBottom = head ? head.offsetTop + head.offsetHeight : 0;
        const plates = [...track.querySelectorAll(".tp-door__plate")].map((plate) => plate.offsetHeight);
        const plate = Math.max(64, ...plates);
        const floor = hall.querySelector(".tp-meet__floor")?.offsetHeight ?? 0;
        const room = (stage.clientHeight - headBottom - floor - plate - 40) / 1.3;
        const doorWidth = Math.max(128, Math.min(256, 0.15 * innerWidth, room));
        hall.style.setProperty("--door-w", `${doorWidth.toFixed(0)}px`);
      } else {
        hall?.style.removeProperty("--door-w");
      }

      setTravel(track ? Math.max(0, track.scrollWidth - innerWidth) : 0);
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    if (hallRef.current?.parentElement) observer.observe(hallRef.current.parentElement);
    addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      removeEventListener("resize", measure);
    };
  }, [reducedMotion]);

  const { scrollYProgress } = useScroll({ target: rangeRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35 });
  const x = useTransform(progress, [0, 1], [0, -travel]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!pinned || !track) return;

    const update = (offset, cue) => {
      hallRef.current?.style.setProperty("--floor-x", `${offset.toFixed(1)}px`);
      const doorway = 0.36 * innerWidth;
      for (const door of track.children) {
        const open = door.offsetLeft + offset < doorway;
        if ((door.dataset.open === "true") !== open) {
          door.dataset.open = String(open);
          if (open && cue) cuePup({ look: door, secs: 0.9 });
        }
      }
    };

    update(x.get(), false);
    return x.on("change", (offset) => update(offset, true));
  }, [pinned, x]);

  if (!puppies.length) return null;

  const allHref = section.data.ctaHref ?? "/puppies";

  return (
    <Scene tone={tone} aria-labelledby="meet-title" className="tp-meet" data-pinned={pinned || undefined}>
      <div
        ref={rangeRef}
        data-pin-range
        style={{
          height: pinned ? `calc(100vh + ${Math.round(0.8 * travel)}px)` : undefined,
          "--pinned": Number(pinned),
        }}
      >
        <div className="tp-meet__stage">
          <header className="tp-meet__head gutter">
            <div>
              <h2 id="meet-title" className="font-plush text-huge">
                {section.heading}
              </h2>
              {section.body && (
                <p className="text-lede mt-3 max-w-[44ch] text-[var(--ink-soft)]">{section.body}</p>
              )}
            </div>
            {section.data.ctaLabel && (
              <Link href={allHref} className="btn btn-primary shrink-0">
                {section.data.ctaLabel}
              </Link>
            )}
          </header>
          <div ref={hallRef} className="tp-meet__hall">
            <m.ol
              ref={trackRef}
              style={pinned ? { x } : undefined}
              className="tp-meet__track"
              data-treadmill
              aria-label="Puppies looking for a family"
            >
              {puppies.map((pup, index) => (
                <li key={pup.id} className="tp-door" data-open={pinned ? "false" : "true"}>
                  <Door pup={pup} index={index} sizes="(min-width: 1024px) 15rem, 44vw" />
                </li>
              ))}
              <li className="tp-door tp-door--all" data-open="true">
                <Link href={allHref} className="tp-door__link">
                  <span className="tp-door__frame tp-door__frame--all">
                    <span className="font-plush tp-door__all">Meet them all</span>
                  </span>
                </Link>
              </li>
            </m.ol>
            <div aria-hidden className="tp-meet__floor" />
            <PupStop
              pose={pinned ? "walk" : "sit"}
              act={pinned ? "treadmill" : undefined}
              className="tp-meet__teddy"
            />
          </div>
        </div>
      </div>
    </Scene>
  );
}

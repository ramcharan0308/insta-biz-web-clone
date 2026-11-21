import Link from "next/link";
import Media from "@/components/media/Media";
import { PAW_PATH } from "@/lib/paw";
import { maskUrl, sketchFor } from "./sketch";

export const STATUS_LABELS = {
  available: "Available",
  reserved: "Reserved",
  rehomed: "Gone home",
};

export const SKETCH_SIZES =
  "(min-width: 1536px) 17rem, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw";

function Doodle({ doodle }) {
  const placement = `translate(${doodle.x.toFixed(1)} ${doodle.y.toFixed(1)}) rotate(${doodle.rot.toFixed(0)}) scale(${doodle.size.toFixed(2)})`;
  const stroke = {
    fill: "none",
    stroke: doodle.ink,
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  return (
    <g transform={placement}>
      <g className="tp-sketch__doodle">
        {doodle.kind === "sparkle" && (
          <path
            d="M0 -6c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z"
            fill={doodle.ink}
          />
        )}
        {doodle.kind === "heart" && (
          <path
            d="M0 5C-4.6 1.8-6.4-.8-6.4-3.2c0-1.9 1.5-3.3 3.3-3.3 1.3 0 2.4.7 3.1 1.9.7-1.2 1.8-1.9 3.1-1.9 1.8 0 3.3 1.4 3.3 3.3C6.4-.8 4.6 1.8 0 5z"
            {...stroke}
          />
        )}
        {doodle.kind === "dashes" && <path d="M-5 -5l4 2M-6 0h5M-5 5l4 -2" {...stroke} />}
        {doodle.kind === "swirl" && (
          <path
            d="M0 0c1.6-.6 2.4 1.4.8 2.6-2 1.4-4.6-.4-4-3 .7-3 4.8-3.8 6.8-1.2 2.4 3-0.2 7.4-3.8 7.2"
            {...stroke}
          />
        )}
        {doodle.kind === "dots" && (
          <g fill={doodle.ink}>
            <circle cx="-4" cy="1" r="1.2" />
            <circle cx="0" cy="-2" r="1.2" />
            <circle cx="4" cy="1" r="1.2" />
          </g>
        )}
        {doodle.kind === "paw" && (
          <path
            d={PAW_PATH}
            transform="scale(.17) translate(-32 -34)"
            fill={doodle.ink}
            opacity={0.85}
          />
        )}
      </g>
    </g>
  );
}

function describe(pup) {
  const breed = pup.name ? `, ${pup.breed}` : "";
  const age = pup.age ? `, ${pup.age}` : "";
  return `${pup.displayName}${breed}, ${pup.genderLabel.toLowerCase()}${age}, ${STATUS_LABELS[pup.status].toLowerCase()}`;
}

// A puppy drawn into Teddy's sketchbook. `small` is the gone-home variant.
export default function SketchCard({ pup, index = 0, sizes = SKETCH_SIZES, preload = false, small = false }) {
  const sketch = sketchFor(pup.slug);
  const mask = maskUrl(sketch.mask);
  const hasVideo = pup.media.some((item) => item.kind === "video");

  return (
    <Link
      href={`/puppies/${pup.slug}`}
      className={`tp-sketch${small ? " tp-sketch--small" : ""}`}
      data-reveal
      style={{
        "--tilt": `${sketch.tilt.toFixed(2)}deg`,
        "--d": `${(index % 8) * 70}ms`,
        "--wash": sketch.wash.color,
      }}
      aria-label={describe(pup)}
    >
      <span className="tp-sketch__frame">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="tp-sketch__wash"
          style={{ translate: `${sketch.wash.dx.toFixed(1)}% ${sketch.wash.dy.toFixed(1)}%` }}
        >
          <path d={sketch.wash.d} />
        </svg>
        <span className="tp-sketch__photo" style={{ maskImage: mask, WebkitMaskImage: mask }}>
          {pup.cover && <Media media={pup.cover} sizes={sizes} preload={preload} alt="" />}
        </span>
        <svg aria-hidden viewBox="0 0 100 100" className="tp-sketch__ink">
          <path d={sketch.outline} pathLength={1} className="tp-sketch__line" />
          <path d={sketch.retrace} pathLength={1} className="tp-sketch__line tp-sketch__line--retrace" />
          {sketch.doodles.map((doodle, i) => (
            <Doodle key={i} doodle={doodle} />
          ))}
        </svg>
        {!small && <span className="tp-sketch__sticker font-scrawl">{STATUS_LABELS[pup.status]}</span>}
        {hasVideo && !small && <span className="tp-sketch__video">▶ video</span>}
        {small && (
          <span className="tp-sketch__sticker tp-sketch__sticker--home font-scrawl">gone home ♥</span>
        )}
      </span>
      <span className="tp-sketch__name font-plush">{pup.displayName}</span>
      {!small && (
        <span className="tp-sketch__meta">
          {pup.name ? `${pup.breed} · ` : ""}
          {pup.genderLabel.toLowerCase()}
          {pup.age ? ` · ${pup.age}` : ""}
        </span>
      )}
    </Link>
  );
}

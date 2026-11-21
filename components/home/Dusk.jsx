"use client";

import Link from "next/link";
import Polaroid from "@/components/media/Polaroid";
import { usePhotoViewer } from "@/components/media/usePhotoViewer";
import PupStop from "@/components/pup/PupStop";
import RevealScope from "@/components/RevealScope";
import Scene from "./Scene";

const PRINT_SIZES = "(min-width: 1024px) 18vw, (min-width: 640px) 28vw, 42vw";

// prints land in a scattered order rather than left to right
const LANDING_ORDER = [3, 0, 5, 1, 6, 2, 7, 4];

function Testimonial({ testimonial }) {
  return (
    <figure className="tp-dusk__note">
      <blockquote className="font-plush-text">
        “{testimonial.quote}”
      </blockquote>
      <figcaption className="font-scrawl">
        {testimonial.author}
        {testimonial.location ? `, ${testimonial.location}` : ""}
      </figcaption>
    </figure>
  );
}

// Evening falls: a shopfront wall pinned with family photos, the pup waiting by the door.
export default function Dusk({ section, photos, testimonial, tone }) {
  const prints = photos.slice(0, 8);
  const { open, viewer } = usePhotoViewer(photos, PRINT_SIZES);

  if (!photos.length) return null;

  return (
    <Scene tone={tone} aria-labelledby="dusk-title" className="tp-dusk">
      <div className="tp-dusk__sky gutter">
        <div className="tp-dusk__head">
          <h2 id="dusk-title" className="font-plush text-huge">
            {section.heading}
          </h2>
          {section.body && <p className="text-lede mt-5 max-w-[50ch] text-[var(--ink-soft)]">{section.body}</p>}
        </div>
        {testimonial && <Testimonial testimonial={testimonial} />}
      </div>
      <div className="tp-photowall">
        <RevealScope className="tp-photowall__wall">
          <ul className="tp-photowall__prints" aria-label="Photos from TeddyPups families">
            {prints.map((photo, index) => (
              <li
                key={photo.id}
                data-reveal
                data-pup-look={index === 1 || index === 4 ? "" : undefined}
                style={{ "--d": `${110 * LANDING_ORDER[index]}ms` }}
              >
                <button
                  type="button"
                  className="tp-photowall__print"
                  onClick={() => open(index)}
                  aria-label={`Open photo ${index + 1} of ${photos.length}${photo.caption ? `: ${photo.caption}` : ""}`}
                >
                  <Polaroid media={photo} order={index} sizes={PRINT_SIZES} />
                </button>
              </li>
            ))}
          </ul>
          <div className="tp-facade__ground">
            <span aria-hidden className="tp-facade__door" />
            <span aria-hidden className="tp-lamp">
              <span className="tp-lamp__light" />
            </span>
            {section.data.ctaLabel && (
              <Link href={section.data.ctaHref ?? "/happy-families"} className="btn btn-primary tp-facade__cta">
                {section.data.ctaLabel}
              </Link>
            )}
            <PupStop pose="sit" facing="right" className="tp-dusk__teddy" />
          </div>
        </RevealScope>
        <div aria-hidden className="tp-street__pavement" />
      </div>
      {viewer}
    </Scene>
  );
}

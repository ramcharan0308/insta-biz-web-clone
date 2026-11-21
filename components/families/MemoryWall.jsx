"use client";

import PawIcon from "@/components/PawIcon";
import RevealScope from "@/components/RevealScope";
import Polaroid from "@/components/media/Polaroid";
import { usePhotoViewer } from "@/components/media/usePhotoViewer";

const SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 45vw";

export default function MemoryWall({ photos }) {
  const { open, viewer } = usePhotoViewer(photos, SIZES);

  return (
    <>
      <RevealScope>
        <ul className="tp-wall" aria-label="Photos from TeddyPups families">
          {photos.map((photo, i) => (
            <li key={photo.id} className="tp-wall__item" data-reveal style={{ "--d": `${(i % 4) * 60}ms` }}>
              <button
                type="button"
                className="tp-wall__print"
                onClick={() => open(i)}
                aria-label={`Open photo ${i + 1} of ${photos.length}${photo.caption ? `: ${photo.caption}` : ""}`}
              >
                <Polaroid media={photo} order={i} sizes={SIZES} priority={i < 2} />
                <PawIcon className="tp-wall__paw" />
              </button>
            </li>
          ))}
        </ul>
      </RevealScope>
      {viewer}
    </>
  );
}

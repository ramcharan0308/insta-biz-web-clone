import Media from "@/components/media/Media";
import PawIcon from "@/components/PawIcon";
import { SkylineIcon } from "@/components/how-it-works/icons";
import { site } from "@/data/site";

const showroomPhoto = {
  id: "skvodl2NZiKq",
  url: "/media/skvodl2NZiKq/cefab5eee9/27b888_323008bb0f6a41d4bde2a0da7206cd98f003.jpg",
  kind: "image",
  width: 1080,
  height: 1920,
  alt: "The apricot teddy bear puppy from our showroom, held up to say hello",
  caption: "",
  focalX: 0.453,
  focalY: 0.444,
  color: "#685848",
  blurDataUrl:
    "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAAAwAgCdASoJABAAA4BaJbACdAYtza4BbcHsAADiF1VEqDVt16ac+uAmdBB2LI4q3G/6Bl/9tetZIF+8zMdSr3JKQa/JOA7nZQIC4SJVG9giEvNF2iUQveGdBkyGxtAA",
  durationS: null,
  poster: null,
};

// placeholder link until the real maps pin is set up
const MAPS_URL = "https://www.instabizweb.com/";

export default function Shopfront() {
  return (
    <section aria-labelledby="visit-title" className="tp-shopfront mt-12">
      <SkylineIcon className="absolute -bottom-1 right-0 w-3/4 text-toffee/30" />
      <div className="tp-visit relative p-7 pt-6">
        <div>
          <h2 id="visit-title" className="font-plush text-[2rem] leading-tight">
            Visit us in Downtown Dubai
          </h2>
          <p className="mt-3 max-w-[38ch] text-cocoa-soft">
            Step into our Downtown Dubai showroom and experience the joy of choosing your puppy
            face-to-face.
          </p>
          <p className="mt-4 flex items-center gap-2 font-semibold">
            <PawIcon className="size-5 shrink-0 text-toffee-deep" />
            {site.address}
          </p>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6 !bg-milk">
            Open in Google Maps
          </a>
        </div>
        <figure className="tp-visit__photo">
          <Media media={showroomPhoto} sizes="(min-width: 640px) 11rem, 90vw" />
        </figure>
      </div>
    </section>
  );
}

import Link from "next/link";
import Media from "@/components/media/Media";
import PupStop from "@/components/pup/PupStop";
import { site } from "@/data/site";
import Scene from "./Scene";

// Last stop of the day: a front door with a puppy waiting just inside.
export default function House({ tone, pup }) {
  return (
    <Scene tone={tone} className="tp-home" aria-labelledby="cta-title">
      <div className="tp-home__copy gutter">
        <h2 id="cta-title" className="font-plush text-huge">
          Ready to meet your new best friend?
        </h2>
        <p className="tp-home__lede">
          Bring home a healthy, happy teacup or designer puppy with expert guidance every step of the way. We help
          you find the right match and ensure a smooth, safe delivery across the UAE.
        </p>
      </div>
      <div className="tp-house">
        <span aria-hidden className="tp-house__plant tp-house__plant--left" />
        <span aria-hidden className="tp-house__lamp" />
        <div className="tp-house__doorway">
          <span className="tp-house__inside">
            {pup?.cover && <Media media={pup.cover} sizes="16rem" alt={`${pup.displayName}, waiting inside`} />}
          </span>
          <span aria-hidden className="tp-house__door">
            <span className="tp-house__peep" />
            <span className="tp-house__knob" />
          </span>
        </div>
        <span aria-hidden className="tp-house__plant tp-house__plant--right" />
        <span aria-hidden className="tp-house__mat font-scrawl">
          welcome home
        </span>
        <PupStop pose="bow" facing="right" className="tp-house__teddy" />
      </div>
      <div className="tp-home__actions gutter">
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
          Enquire on WhatsApp
        </a>
        <Link href="/contact" className="btn btn-ghost tp-home__ghost">
          Visit &amp; contact
        </Link>
      </div>
    </Scene>
  );
}

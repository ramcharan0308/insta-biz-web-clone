import Link from "next/link";
import Media from "@/components/media/Media";

const TILTS = [-1.4, 1.1, -0.6, 1.6, -1.1, 0.8];

export default function GoneHomeTicket({ pup, index }) {
  const slot = index % TILTS.length;

  return (
    <li className="tp-ticket" data-reveal style={{ "--tilt": `${TILTS[slot]}deg`, "--i": slot }}>
      <Link href={`/puppies/${pup.slug}`} className="tp-ticket__link">
        <span className="tp-ticket__main">
          <span className="tp-ticket__photo">{pup.cover && <Media media={pup.cover} sizes="7rem" />}</span>
          <span className="tp-ticket__body">
            <span className="font-scrawl tp-ticket__kicker">one ticket home</span>
            <span className="font-plush tp-ticket__name">{pup.displayName}</span>
            <span className="tp-ticket__meta">
              {pup.name ? `${pup.breed}, ${pup.genderLabel.toLowerCase()}` : pup.genderLabel}
            </span>
            <span className="tp-ticket__route">
              <span>{pup.origin?.slug === "local" ? "Dubai showroom" : "TeddyPups"}</span>
              <svg viewBox="0 0 60 12" aria-hidden>
                <path d="M2 6h46" />
                <path d="M44 2l6 4-6 4" />
              </svg>
              <span>home ♥</span>
            </span>
          </span>
        </span>
        <span aria-hidden className="tp-ticket__stub">
          <span className="font-plush">admit one</span>
        </span>
      </Link>
    </li>
  );
}

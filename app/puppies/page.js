import { Suspense } from "react";
import RevealScope from "@/components/RevealScope";
import PupBuddy from "@/components/pup/PupBuddy";
import GoneHomeStrip from "@/components/puppies/GoneHomeStrip";
import PuppyBrowser from "@/components/puppies/PuppyBrowser";
import SketchCard from "@/components/puppies/SketchCard";
import { puppies } from "@/data/puppies";
import { site } from "@/data/site";

// every breed we list; the browser only offers the ones currently in stock
const BREEDS = [
  { slug: "maltipoo", name: "Maltipoo" },
  { slug: "pomeranian", name: "Pomeranian" },
  { slug: "poodle", name: "Poodle" },
  { slug: "cavapoo", name: "Cavapoo" },
  { slug: "shih-tzu", name: "Shih Tzu" },
  { slug: "maltese", name: "Maltese" },
  { slug: "bichon", name: "Bichon" },
  { slug: "pomsky", name: "Pomsky" },
];

export const metadata = {
  title: "Available puppies",
  description:
    "Teacup and teddy bear puppies available now in Dubai and imported from trusted breeders — every listing shows real photos of the puppy.",
  alternates: { canonical: "/puppies" },
};

// what shows before the filters can read the query string
function StaticSketches() {
  return (
    <ul className="tp-sketches mt-20">
      {puppies.map((pup, index) => (
        <li key={pup.id}>
          <SketchCard pup={pup} index={index} />
        </li>
      ))}
    </ul>
  );
}

export default function PuppiesPage() {
  return (
    <div data-page="pups" className="tp-page">
      <section aria-labelledby="pups-title" className="tp-sketchbook">
        <div className="gutter mx-auto max-w-[110rem] pb-24 pt-10 md:pt-16">
          <RevealScope className="tp-sketchbook__head">
            <div className="tp-sketchbook__words">
              <p className="font-scrawl text-lg text-toffee-ink" data-reveal>
                from Teddy&apos;s sketchbook
              </p>
              <h1 id="pups-title" className="font-plush text-giant tp-sketchbook__title" data-reveal>
                Available puppies
                <svg
                  aria-hidden
                  viewBox="0 0 400 24"
                  preserveAspectRatio="none"
                  className="tp-sketchbook__underline"
                >
                  <path d="M4 15c40-9 70 5 112-2s70-9 112 0 74 8 116-1 38-4 52 1" pathLength={1} />
                </svg>
              </h1>
              <p className="tp-sketchbook__lede text-lede mt-6 max-w-[46ch] text-cocoa-soft" data-reveal>
                Every listing shows real photos of the actual puppy. Open a profile to see them all, then ask us
                about them on WhatsApp.
              </p>
            </div>
            <div className="tp-sketchbook__self" data-reveal>
              <PupBuddy pose="sit" facing="left" label="Teddy, the TeddyPups puppy" />
              <span className="font-scrawl tp-sketchbook__caption">self-portrait</span>
            </div>
          </RevealScope>
          <div className="mt-12">
            <Suspense fallback={<StaticSketches />}>
              <PuppyBrowser puppies={puppies} breeds={BREEDS} whatsappHref={site.whatsapp} />
            </Suspense>
          </div>
        </div>
      </section>
      <GoneHomeStrip />
    </div>
  );
}

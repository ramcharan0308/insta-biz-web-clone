"use client";

import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import RevealScope from "@/components/RevealScope";
import PupBuddy from "@/components/pup/PupBuddy";
import SketchCard, { SKETCH_SIZES } from "./SketchCard";

const FILTER_KEYS = ["origin", "breed", "gender", "collection"];

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="tp-sticker-chip">
      {children}
    </button>
  );
}

function FilterRow({ label, children }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-scrawl mr-1 w-full shrink-0 text-cocoa-soft sm:w-28">{label}</span>
      {children}
    </div>
  );
}

const matches = (pup, filters) =>
  (!filters.origin || pup.origin?.slug === filters.origin) &&
  (!filters.breed || pup.breeds.some((breed) => breed.slug === filters.breed)) &&
  (!filters.gender || pup.gender === filters.gender || pup.gender === "male-female") &&
  (!filters.collection || pup.collections.some((c) => c.slug === filters.collection));

export default function PuppyBrowser({ puppies, breeds, whatsappHref }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const filters = useMemo(
    () => Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ""])),
    [searchParams],
  );

  // replaceState keeps the scroll position and next/navigation picks the change up
  const clearFilters = () => window.history.replaceState(null, "", pathname);

  const toggle = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && filters[key] !== value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const shown = useMemo(() => puppies.filter((pup) => matches(pup, filters)), [puppies, filters]);

  const filtering = FILTER_KEYS.some((key) => filters[key]);
  const breedsInStock = breeds.filter((breed) =>
    puppies.some((pup) => pup.breeds.some((b) => b.slug === breed.slug)),
  );
  const hasKoreanTeacup = puppies.some((pup) => pup.collections.some((c) => c.slug === "korean-teacup"));
  const hasLocal = puppies.some((pup) => pup.origin?.slug === "local");

  return (
    <div>
      <div role="group" aria-label="Filter puppies" className="tp-sketchpad flex flex-col gap-4">
        <FilterRow label="where">
          <Chip active={!filters.origin && !filters.collection} onClick={clearFilters}>
            Everywhere
          </Chip>
          {hasLocal && (
            <Chip active={filters.origin === "local"} onClick={() => toggle("origin", "local")}>
              In Dubai
            </Chip>
          )}
          <Chip active={filters.origin === "imported"} onClick={() => toggle("origin", "imported")}>
            Imported
          </Chip>
          {hasKoreanTeacup && (
            <Chip
              active={filters.collection === "korean-teacup"}
              onClick={() => toggle("collection", "korean-teacup")}
            >
              Korean Teacup
            </Chip>
          )}
        </FilterRow>
        <FilterRow label="breed">
          {breedsInStock.map((breed) => (
            <Chip
              key={breed.slug}
              active={filters.breed === breed.slug}
              onClick={() => toggle("breed", breed.slug)}
            >
              {breed.name}
            </Chip>
          ))}
        </FilterRow>
        <FilterRow label="boy or girl">
          <Chip active={filters.gender === "male"} onClick={() => toggle("gender", "male")}>
            Boys
          </Chip>
          <Chip active={filters.gender === "female"} onClick={() => toggle("gender", "female")}>
            Girls
          </Chip>
          {filtering && (
            <button
              type="button"
              onClick={clearFilters}
              className="link-ink ml-auto text-[0.95rem] font-semibold"
            >
              Clear filters
            </button>
          )}
        </FilterRow>
      </div>

      <p className="font-scrawl mt-10 text-lg text-[var(--ink-soft)]" aria-live="polite">
        {shown.length === 1 ? "1 puppy" : `${shown.length} puppies`} {filtering ? "match" : "looking for a home"}
      </p>

      {shown.length ? (
        <RevealScope>
          <m.ul layout className="tp-sketches mt-8">
            <AnimatePresence mode="popLayout">
              {shown.map((pup, index) => (
                <m.li
                  key={pup.id}
                  layout
                  initial={{ opacity: 0, scale: 0.86 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.86, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                >
                  <SketchCard pup={pup} index={index} sizes={SKETCH_SIZES} preload={index < 3} />
                </m.li>
              ))}
            </AnimatePresence>
          </m.ul>
        </RevealScope>
      ) : (
        <div className="tp-sketchpad mt-10 grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-10">
          <PupBuddy pose="sit" act="tilt" className="mx-auto w-44 md:w-52" label="Teddy, tilting his head" />
          <div>
            <p className="font-plush text-big">No puppies match just now.</p>
            <p className="mt-3 max-w-[48ch] text-cocoa-soft">
              Tell us what you&apos;re hoping for and we&apos;ll let you know what&apos;s in our showroom or what
              we can bring in for you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                Ask on WhatsApp
              </a>
              <button type="button" onClick={clearFilters} className="btn btn-ghost">
                Show all puppies
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

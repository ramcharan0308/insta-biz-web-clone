import Link from "next/link";
import RevealScope from "@/components/RevealScope";
import { goneHome } from "@/data/gone-home";
import SketchCard from "./SketchCard";

export default function GoneHomeStrip() {
  return (
    <section aria-labelledby="gone-title" className="tp-gone-strip">
      <RevealScope className="gutter mx-auto flex max-w-[110rem] flex-col gap-10 md:flex-row md:items-center">
        <div className="md:w-1/3" data-reveal>
          <h2 id="gone-title" className="font-plush text-big">
            Already gone home
          </h2>
          <p className="mt-3 text-cocoa-soft">These puppies have found their families.</p>
          <Link href="/gone-home" className="btn btn-primary mt-6">
            See the puppies who&apos;ve gone home
          </Link>
        </div>
        <ul className="tp-gone-strip__row" aria-label="Some puppies who have gone home">
          {goneHome.slice(0, 5).map((pup, index) => (
            <li key={pup.id}>
              <SketchCard pup={pup} index={index} sizes="9rem" small />
            </li>
          ))}
        </ul>
      </RevealScope>
    </section>
  );
}

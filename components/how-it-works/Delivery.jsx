import Flight from "@/components/home/Flight";
import { SkylineIcon } from "./icons";

const options = [
  {
    title: "Take your puppy home the same day",
    text: "Local puppies are available immediately — visit, fall in love, and go home together.",
  },
  {
    title: "Delivery within Dubai",
    text: "Prefer to stay home? We deliver your puppy to your door within Dubai, safely and comfortably.",
  },
  {
    title: "Safe international cargo",
    text: "We handle all the paperwork and ensure comfortable travel so your puppy arrives happy and stress-free.",
  },
  {
    title: "Worldwide delivery",
    text: "We safely deliver puppies to loving homes all around the world. Our trusted international cargo partners ensure your new furry friend travels comfortably and arrives safely, no matter the distance.",
  },
];

export default function Delivery() {
  return (
    <section
      id="delivery"
      aria-labelledby="delivery-title"
      className="mt-24 grid items-center gap-10 lg:grid-cols-12"
    >
      <div className="lg:col-span-6">
        <h2 id="delivery-title" className="font-plush text-huge">
          Delivery &amp; collection
        </h2>
        <p className="text-lede mt-5 text-[var(--ink-soft)]">
          From a same-day visit in Downtown Dubai to a flight from Korea, every puppy travels
          comfortably and arrives safely.
        </p>
        <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {options.map((option) => (
            <li key={option.title}>
              <h3 className="font-plush-text text-[1.3rem] font-bold leading-snug">{option.title}</h3>
              <p className="mt-1.5 text-[var(--ink-soft)]">{option.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative h-[clamp(14rem,30vw,22rem)] lg:col-span-6">
        <SkylineIcon className="absolute inset-x-0 bottom-0 w-full text-cocoa/25" />
        <Flight photo={null} label="A plane flying puppies from Korea to Dubai" />
      </div>
    </section>
  );
}

import { CargoIcon, ChatIcon, HealthIcon } from "./icons";

const promises = [
  {
    title: "Hand-selected breeders",
    text: "We work only with breeders who uphold the highest ethical and health standards.",
    Icon: HealthIcon,
    shape: "round",
    ink: "#a24a1a",
    tilt: -8,
  },
  {
    title: "Full transparency",
    text: "Photos, videos, and health certificates are shared before your puppy travels.",
    Icon: CargoIcon,
    shape: "ticket",
    ink: "#1f6b45",
    tilt: 5,
  },
  {
    title: "Safe, stress-free delivery",
    text: "We handle every detail of the import process, so your puppy arrives happy, healthy, and ready to love you.",
    Icon: ChatIcon,
    shape: "oval",
    ink: "#5a3a28",
    tilt: -4,
  },
];

export default function PuppyPromise() {
  return (
    <section id="promise" aria-labelledby="promise-title" className="tp-paper mt-24 -rotate-[0.6deg]">
      <p aria-hidden className="font-scrawl text-lg text-toffee-ink">
        puppy passport
      </p>
      <h2 id="promise-title" className="font-plush text-huge mt-1 max-w-[16ch]">
        Our premium puppy promise
      </h2>
      <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {promises.map(({ title, text, Icon, shape, ink, tilt }, i) => (
          <li
            key={title}
            className="tp-entry"
            style={{ "--ink-stamp": ink, "--tilt": `${tilt}deg`, "--i": i }}
          >
            <span className={`tp-stamp tp-stamp--${shape}`}>
              <Icon className="tp-stamp__icon" />
              <span className="tp-stamp__title font-plush">{title}</span>
            </span>
            <p className="tp-entry__text">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

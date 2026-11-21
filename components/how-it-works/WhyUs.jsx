import { CargoIcon, ChatIcon, HealthIcon } from "./icons";

const reasons = [
  {
    title: "International cargo",
    text: "We safely deliver puppies to loving homes all around the world. Our trusted international cargo partners ensure your new furry friend travels comfortably and arrives safely, no matter the distance.",
    Icon: CargoIcon,
  },
  {
    title: "Support 24/7",
    text: "Our team is available 24/7 to answer your questions and assist you through every step of the adoption process. From choosing your puppy to post-delivery support — we're just a message away.",
    Icon: ChatIcon,
  },
  {
    title: "Health guarantee",
    text: "All our puppies come with a verified health certificate from licensed vets. We ensure every puppy is vaccinated, dewormed, and thoroughly checked before joining your family.",
    Icon: HealthIcon,
  },
];

export default function WhyUs() {
  return (
    <section id="why" aria-labelledby="why-title" className="mt-24 grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h2 id="why-title" className="font-plush text-huge">
          Why choose us
        </h2>
        <p className="text-lede mt-6 text-[var(--ink-soft)]">
          We&apos;re here to help you find a new family member. From the moment you visit our site to
          the joyful day your puppy arrives at your door, we&apos;re with you every step of the way. Our
          mission is to make the entire adoption process smooth, transparent, and full of love.
        </p>
      </div>
      <ul className="space-y-8 lg:col-span-6 lg:col-start-7">
        {reasons.map(({ title, text, Icon }) => (
          <li key={title} className="flex gap-5">
            <Icon className="size-14 shrink-0 text-toffee-deep" />
            <div>
              <h3 className="font-plush text-[1.7rem]">{title}</h3>
              <p className="mt-2 text-[var(--ink-soft)]">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

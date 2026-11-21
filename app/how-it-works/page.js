import Link from "next/link";
import Scene from "@/components/home/Scene";
import PupBuddy from "@/components/pup/PupBuddy";
import Journeys from "@/components/how-it-works/Journeys";
import PuppyPromise from "@/components/how-it-works/PuppyPromise";
import Delivery from "@/components/how-it-works/Delivery";
import WhyUs from "@/components/how-it-works/WhyUs";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "Meet a local puppy in our Downtown Dubai showroom or reserve a premium teacup breed imported for you — every step, from choosing to coming home.",
  path: "/how-it-works",
});

const sections = [
  { href: "#two-ways", label: "Two ways home" },
  { href: "#promise", label: "Our premium puppy promise" },
  { href: "#delivery", label: "Delivery & collection" },
  { href: "#why", label: "Why choose us" },
];

const journeys = [
  {
    key: "local",
    label: "In Dubai",
    hint: "meet in person",
    heading: "Meet your puppy in person",
    body: "Step into our Downtown Dubai showroom and experience the joy of choosing your puppy face-to-face. We source healthy, well-socialized puppies from trusted local breeders, ensuring they're raised with care, proper nutrition, and veterinary checks.",
    steps: [
      {
        title: "Explore our puppies",
        text: "Browse our website to view the available puppies. Each listing includes photos, breed details, age, and health information.",
      },
      {
        title: "Choose your puppy",
        text: "Once you find a puppy you love, open their profile for more information or to enquire further. You can also reach out to us directly if you have any questions.",
      },
      {
        title: "Meet before you choose",
        text: "Spend time bonding before making your decision.",
      },
      {
        title: "Pick-up or delivery",
        text: "Pick up your puppy from us or have them delivered to your home within Dubai. Our delivery service is safe and reliable, ensuring your puppy arrives comfortably.",
      },
    ],
  },
  {
    key: "imported",
    label: "Imported",
    hint: "order upon request",
    heading: "Order upon request",
    body: "Looking for a truly exceptional companion? Our Order Upon Request service gives you access to some of the world's most sought-after teacup breeds — ethically sourced from the most reputable, certified breeders across Europe, Korea, and beyond.",
    note: "From Korean teacup poodles to rare Maltese, Pom, and Yorkie lines, we bring the world's finest puppies to Dubai, just for you.",
    steps: [
      {
        title: "Reserve your puppy",
        text: "Browse our selection of available breeds and place a reservation for the teacup puppy that captures your heart. Our reservation-only model ensures that each puppy is specifically sourced to meet your preferences.",
      },
      {
        title: "Personalized consultation",
        text: "Once your reservation is confirmed, we will work closely with you to finalize details and provide updates on your puppy's journey.",
      },
      {
        title: "Import and arrival",
        text: "We manage all aspects of the import process, including health checks, travel arrangements, and necessary documentation. Your puppy will be carefully transported and will arrive ready to join your family.",
      },
      {
        title: "Welcome home",
        text: "Upon arrival, we provide support to help your new puppy acclimate to their new environment. Our team is available for any additional assistance and to ensure a smooth transition into your home.",
      },
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <div data-page="how" className="tp-page">
      <Scene
        tone={{ top: "#fffbf3", bottom: "#f6cc85" }}
        aria-labelledby="how-title"
      >
        <div className="gutter mx-auto max-w-[110rem] pb-24 pt-10 md:pt-16">
          <header className="grid gap-8 md:grid-cols-12 md:items-end">
            <h1 id="how-title" className="font-plush text-giant md:col-span-7">
              How it works
            </h1>
            <p className="text-lede text-[var(--ink-soft)] md:col-span-5 md:pb-4">
              Whether you choose to visit us locally or order a premium breed from overseas, TeddyPups
              is here to make the experience unforgettable.
            </p>
          </header>

          <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2">
            {sections.map((section, i) => (
              <a
                key={section.href}
                href={section.href}
                className="chip h-11 border-2 border-cocoa !bg-milk px-4 hover:!bg-honey-soft"
              >
                <span className="font-plush text-toffee">{i + 1}</span> {section.label}
              </a>
            ))}
          </nav>

          <div id="two-ways">
            <Journeys journeys={journeys} />
          </div>

          <PuppyPromise />
          <Delivery />
          <WhyUs />

          <section
            aria-labelledby="care-title"
            className="tp-board mt-24 grid items-center gap-8 md:grid-cols-[1fr_auto] md:!p-12"
          >
            <div>
              <h2 id="care-title" className="font-plush text-big">
                Unique and high quality puppies
              </h2>
              <p className="text-lede measure mt-5 text-cocoa-soft">
                When you choose TeddyPups, you can trust that you&apos;re getting a puppy of the highest
                quality. We also provide guidance and support to new pet owners, offering advice on
                training, nutrition, and general care to ensure a smooth transition for you and your new
                furry friend.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                  Ask us on WhatsApp
                </a>
                <Link href="/puppies" className="btn btn-ghost">
                  See available puppies
                </Link>
              </div>
            </div>
            <PupBuddy pose="bow" facing="left" className="mx-auto w-48 md:w-56" label="Teddy, ready to play" />
          </section>
        </div>
      </Scene>
    </div>
  );
}

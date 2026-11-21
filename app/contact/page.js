import Scene from "@/components/home/Scene";
import PupBuddy from "@/components/pup/PupBuddy";
import LetterForm from "@/components/contact/LetterForm";
import Shopfront from "@/components/contact/Shopfront";
import { puppies } from "@/data/puppies";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Visit & contact",
  description: "Visit TeddyPups in Downtown Dubai or get in touch on WhatsApp, by phone or email.",
  path: "/contact",
});

// "Max (Maltipoo, boy)", or just "Pomeranian (girl)" when the puppy has no name yet
const puppyOptions = puppies.map((puppy) => {
  const gender = puppy.genderLabel.toLowerCase();
  return {
    id: puppy.id,
    label: puppy.name ? `${puppy.name} (${puppy.breed}, ${gender})` : `${puppy.breed} (${gender})`,
  };
});

const success = {
  heading: "Message received!",
  body: "Thank you — our team will get back to you promptly. For the quickest reply, message us on WhatsApp.",
};

export default function ContactPage() {
  return (
    <div data-page="contact" className="tp-page">
      <Scene
        tone={{ top: "#fff9ee", bottom: "#f9dca4" }}
        aria-labelledby="contact-title"
      >
        <div className="gutter mx-auto max-w-[110rem] pb-24 pt-10 md:pt-16">
          <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h1 id="contact-title" className="font-plush text-giant max-w-[12ch] lg:col-span-7">
              Get in touch with us
            </h1>
            <p className="text-lede text-[var(--ink-soft)] lg:col-span-5 lg:pb-3">
              Have questions about our puppies or adoption process? Fill out the form, and our team will
              get back to you promptly. Whether ready to adopt or just seeking info, we&apos;d love to hear
              from you!
            </p>
          </header>

          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
              <LetterForm puppies={puppyOptions} success={success} whatsappHref={site.whatsapp} />
              <PupBuddy
                pose="sit"
                facing="left"
                className="ml-auto mr-6 -mt-3 w-36 md:w-40"
                label="Teddy, waiting for your letter"
              />
            </div>

            <div className="lg:col-span-5 lg:row-start-1">
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp w-full sm:w-auto"
              >
                WhatsApp {site.phone}
              </a>
              <dl className="mt-10 space-y-6">
                <div>
                  <dt className="font-scrawl text-[var(--ink-soft)]">call us</dt>
                  <dd className="mt-1 text-lg font-semibold">
                    <a className="link-ink" href={site.phoneHref}>
                      {site.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-scrawl text-[var(--ink-soft)]">email</dt>
                  <dd className="mt-1 break-all text-lg font-semibold">
                    <a className="link-ink" href={`mailto:${site.email}`}>
                      {site.email}
                    </a>
                  </dd>
                </div>
              </dl>
              <Shopfront />
            </div>
          </div>
        </div>
      </Scene>
    </div>
  );
}

import Chat from "@/components/home/Chat";
import Dusk from "@/components/home/Dusk";
import Hero from "@/components/home/Hero";
import House from "@/components/home/House";
import Meet from "@/components/home/Meet";
import Passport from "@/components/home/Passport";
import Paths from "@/components/home/Paths";
import Questions from "@/components/home/Questions";
import PupJourney from "@/components/pup/PupJourney";
import { familyPhotos } from "@/data/family-photos";
import { faqs } from "@/data/faqs";
import { homeSections, showroomPhoto, testimonial } from "@/data/home";
import { puppies } from "@/data/puppies";
import { site } from "@/data/site";

const title = "TeddyPups U.A.E. — Premium teacup puppies in Dubai";
const logo = `${site.url}/brand/logo.png`;

export const metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: site.url },
  openGraph: { title, description: site.description, images: [logo] },
  twitter: { card: "summary_large_image", title, description: site.description, images: [logo] },
};

// the page is one long day: each section starts where the sky above it ended
const SKY = ["#fffdf8", "#fff1d8", "#fbe3b4", "#f7d18d", "#f0b866", "#a65a30", "#4d2b19", "#2f1a10", "#24130b"];
const DUSK_FROM = 5;
const SUNSET_AT = 4;

const tone = (index) => ({
  top: SKY[index],
  bottom: SKY[index + 1],
  dark: index >= DUSK_FROM,
  sunset: index === SUNSET_AT,
});

const storeSchema = {
  "@context": "https://schema.org",
  "@type": "PetStore",
  name: site.name,
  description: site.about,
  url: site.url,
  logo,
  image: logo,
  telephone: site.phone,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address,
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  sameAs: site.socials.map((social) => social.href),
};

// breeds we have right now, most puppies first
function breedCounts(list) {
  const counts = new Map();
  for (const pup of list) {
    for (const breed of pup.breeds) {
      const seen = counts.get(breed.slug);
      if (seen) seen.n++;
      else counts.set(breed.slug, { ...breed, n: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.n - a.n);
}

export default function HomePage() {
  const available = puppies.filter((pup) => pup.status === "available");
  const friends = available
    .filter((pup) => pup.cover)
    .map(({ id, slug, displayName, breed, cover }) => ({ id, slug, displayName, breed, cover }));
  const flyer = available.find((pup) => pup.collections.some((c) => c.slug === "korean-teacup"));
  // captioned photos make the best first impression on the wall
  const wallPhotos = [
    ...familyPhotos.filter((photo) => photo.caption),
    ...familyPhotos.filter((photo) => !photo.caption),
  ];

  return (
    <>
      <div data-page="home" className="tp-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />
        <div data-section="hero">
          <Hero tone={tone(0)} friends={friends} />
        </div>
        <div data-section="meet">
          <Meet section={homeSections.meet} puppies={available} tone={tone(1)} />
        </div>
        <div data-section="paths">
          <Paths tone={tone(2)} showroom={showroomPhoto} flyer={flyer} />
        </div>
        <div data-section="journey">
          <Chat
            section={homeSections.journey}
            tone={tone(3)}
            business={site.name}
            greeting={`Hi ${site.shortName}! I'd love to know more about your puppies.`}
            whatsappHref={site.whatsapp}
            breeds={breedCounts(available)}
          />
        </div>
        <div data-section="trust">
          <Passport tone={tone(4)} />
        </div>
        <div data-section="families">
          <Dusk section={homeSections.families} photos={wallPhotos} testimonial={testimonial} tone={tone(5)} />
        </div>
        <div data-section="questions">
          <Questions tone={tone(6)} faqs={faqs.slice(0, 3)} />
        </div>
        <div data-section="cta">
          <House tone={tone(7)} pup={available[0]} />
        </div>
      </div>
      <PupJourney />
    </>
  );
}

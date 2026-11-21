import { Suspense } from "react";
import { notFound } from "next/navigation";
import PuppyStory from "@/components/puppies/PuppyStory";
import { allSlugs, findPuppy } from "@/components/puppies/lookup";
import { site } from "@/data/site";

const ORIGIN_WORDS = { imported: "imported", local: "in Dubai" };

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = findPuppy(slug);
  if (!found) notFound();

  const { pup } = found;
  const title = pup.name
    ? `${pup.name}, ${pup.breed} puppy`
    : `${pup.displayName} puppy (${pup.genderLabel.toLowerCase()})`;
  const hasVideo = pup.media.some((item) => item.kind === "video");
  const description =
    pup.seoDescription ||
    `Meet ${pup.name || `this ${pup.displayName}`}: ${pup.breed}, ${pup.genderLabel.toLowerCase()}, ${pup.age} old, ${ORIGIN_WORDS[pup.origin.slug]}. Real photos${hasVideo ? " and video" : ""} from ${site.name}.`;
  const images = pup.cover
    ? [{ url: pup.cover.url, width: pup.cover.width, height: pup.cover.height, alt: pup.cover.alt }]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/puppies/${pup.slug}` },
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function PuppyPage({ params }) {
  return (
    <div data-page="pup" className="tp-page">
      <Suspense fallback={<div className="gutter mx-auto min-h-[80vh] max-w-[110rem] pt-16" aria-busy="true" />}>
        <PuppyStory params={params} />
      </Suspense>
    </div>
  );
}

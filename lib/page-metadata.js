import { site } from "@/data/site";

// og/twitter tags don't pick up the layout's title template, so spell the full title out
export function pageMetadata({ title, description, path }) {
  const fullTitle = `${title} | ${site.name}`;

  return {
    title,
    description,
    alternates: { canonical: `${site.url}${path}` },
    openGraph: {
      title: fullTitle,
      description,
      siteName: site.name,
      locale: "en_AE",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

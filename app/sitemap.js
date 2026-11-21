import { puppies } from "@/data/puppies";
import { goneHome } from "@/data/gone-home";
import { site } from "@/data/site";

const PAGES = ["/", "/puppies", "/gone-home", "/happy-families", "/how-it-works", "/faq", "/contact"];

export default function sitemap() {
  return [
    ...PAGES.map((path) => ({ url: `${site.url}${path}` })),
    ...[...puppies, ...goneHome].map((puppy) => ({
      url: `${site.url}/puppies/${puppy.slug}`,
      images: [`${site.url}${puppy.cover.url}`],
    })),
  ];
}

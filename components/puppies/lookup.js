import { goneHome } from "@/data/gone-home";
import { puppies } from "@/data/puppies";

// available and gone-home pups share /puppies/[slug]; each page pages through its own list
const LISTS = [puppies, goneHome];

export const allSlugs = () => LISTS.flat().map((pup) => pup.slug);

export function findPuppy(slug) {
  for (const list of LISTS) {
    const at = list.findIndex((pup) => pup.slug === slug);
    if (at === -1) continue;

    return {
      pup: list[at],
      previous: list[(at - 1 + list.length) % list.length],
      next: list[(at + 1) % list.length],
    };
  }
  return null;
}

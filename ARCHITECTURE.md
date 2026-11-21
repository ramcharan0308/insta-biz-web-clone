# Architecture

A clone of the TeddyPups U.A.E. site, built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion and Lenis.

## How it was built

1. **Studied the live site.** I downloaded every page's HTML, the compiled CSS and JS chunks, the RSC payloads and the media.
2. **Rebuilt the design system.** The theme tokens (colours, fonts, easings) go in `app/globals.css`. The hand-written CSS for each section went into feature files under `styles/`.
3. **Rebuilt the components.** Server-rendered markup came from the page HTML. Interactive pieces came from the client JS, rewritten as readable React.
4. **Extracted the data.** Puppies, family photos and FAQs live in `data/`, in the same shape the original CMS sent to the pages.
5. **Verified against the live site.** I took headless Chrome screenshots of both sites at desktop (1440px) and mobile (390px) and pixel-diffed them page by page until they matched.

## Folder structure

```
app/                 routes (server components), metadata, sitemap, robots, error pages
  actions/           server action for the enquiry / contact forms
components/
  layout/            header, mobile menu, footer, page curtain, smooth scroll, cursor trail
  pup/               Teddy, the animated dog mascot
  home/              home page sections
  puppies/           listing, detail page, gone-home tickets, enquiry form
  families/ faq/ contact/ how-it-works/   the remaining pages
  media/             image wrapper, polaroid, full-screen photo viewer
lib/                 small shared helpers (media queries, paw path, form hook)
  pup/               the dog's skeleton, animation driver, scripted tricks, scroll route
data/                site content (puppies, photos, FAQs, contact details)
styles/              CSS split by feature, imported from app/globals.css
public/              images, videos, logo, cursor SVGs
```

## Rendering

- Pages are **server components** and are prerendered at build time. Only interactive parts are client components (`"use client"`).
- `/puppies/[slug]` uses `generateStaticParams`, so all 42 puppy pages (15 available, 27 gone home) are built ahead of time.
- Images go through `components/media/Media.jsx`. It wraps `next/image` and uses each photo's focal point, dominant colour and blur placeholder, so photos never pop in on an empty box.

## The main moving parts

### Smooth scrolling (`components/layout/SmoothScroll.jsx`)
Lenis handles smooth scrolling on mouse devices. Touch devices keep native scrolling. It runs on Framer Motion's frame loop, so scroll and animations update on the same tick. While something locks the page (the mobile menu) it ignores the wheel, and it leaves dialogs to scroll on their own. It is skipped entirely for users who prefer reduced motion. It also handles same-page `#anchor` links smoothly.

### Page transitions (`components/layout/RouteCurtain.jsx`)
On first load, a quilted curtain with a running puppy lifts off the page. When you click an internal link, the curtain intercepts it:

1. The curtain drops.
2. The app navigates with the router.
3. The curtain lifts once the new page has rendered.

It fires `tp:navigate` and `tp:arrived` events, which other components listen to. For example, scroll reveals wait until the curtain is up.

### Scroll reveals (`components/RevealScope.jsx`)
Elements marked `data-reveal` are watched with an `IntersectionObserver` and get `data-revealed` when they enter the viewport. The animation itself is pure CSS.

### Custom cursor (`styles/cursor.css`, `components/layout/PawTrailCanvas.jsx`)
On devices with a mouse, the cursor is a paw SVG, with a "pressed" paw over links and buttons. A full-screen canvas stamps fading paw prints along the mouse path.

### Teddy, the dog mascot (`lib/pup/`, `components/pup/`)
The dog is a puppet built from SVG parts, not an image or a video.

- `rig.js`: the skeleton. It holds the body-part paths, joint positions and named poses (sit, walk, peek, beg, sleep and others), plus a function that turns a pose and a walk cycle into SVG transforms.
- `driver.js`: animates one dog every frame. It handles blinking, tail wagging, eyes following the mouse and blending between poses.
- `acts.js`: short scripted tricks (tilt, woof, sneeze, peekaboo and others), plus the hearts burst you get when you pet him.
- `PupBuddy.jsx`: a dog placed on a page. Hover to pet him; click for a trick.
- `PupStop.jsx` + `PupJourney.jsx` (home page): one dog walks and hops between "stops" placed through the page as you scroll. `route.js` holds the maths for where he should be at any scroll position. Other sections can call `cuePup()` to make him react.

### Other interactive sections
- **Home:** the hero lineup of puppies, the "meet the pups" doors (scroll-pinned, with a spring), the WhatsApp chat that types itself out, the plane flight path driven by `useScroll`, and the photo wall.
- **Puppies:** filter by breed and origin (synced to the URL), the puppy gallery, and the photo viewer (swipe or arrow keys, Framer Motion `AnimatePresence`).
- **How it works:** tabs switch between the local and imported journeys.
- **FAQ:** the notice-board notes. **Contact:** the letter form, which folds into an envelope on success.

## Animation setup

- Framer Motion runs inside `<LazyMotion features={domMax} strict>` (`MotionProvider.jsx`). This keeps the bundle small, and strict mode forces the lighter `m.*` components.
- `MotionConfig reducedMotion="user"` respects the OS reduced-motion setting. The custom hooks in `lib/media-query.js` do the same for non-Framer animations.
- Most decorative motion (curtain, menu, twinkles, stamps, envelope) is CSS keyframes in `styles/`. JavaScript only toggles data attributes.

## Forms

The enquiry form (puppy pages) and the letter form (contact) both post to the `sendEnquiry` server action (`app/actions/enquiry.js`) through `useActionState`. The action:

- validates the fields,
- ignores bots using a hidden honeypot field,
- returns field errors for the form to show.

Delivery (email or CRM) is not connected yet; the action only logs the enquiry.

## Decisions and challenges

- **Exact match over reinterpretation.** Class names, timings, spring values and SVG geometry are kept identical to the original. Pure logic (the dog rig, paw path, sketch frames) was checked by running the original code next to the rewrite and comparing the output.
- **CSS stays as plain CSS.** The original styles are hand-written and keyframe-heavy, so they live in readable per-feature files rather than being forced into utility classes.
- **Next.js 16.4.6 instead of 16.4.0.** The original runs 16.4.0, which has critical security advisories, so I moved to the patched release in the same line.
- **Cache Components.** Next 16 prerenders by default, so the footer year uses a cached component instead of `new Date()` during render.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start
```

# TeddyPups Website Clone

A high-fidelity web clone of the TeddyPups U.A.E. boutique puppy showroom, built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion, and Lenis.

> **Disclaimer**: This project was developed as a technical interview assignment for **Insta Biz Web**, using the public TeddyPups U.A.E. website as a reference for visual fidelity and interaction design. It is not affiliated with, sponsored by, or an official representation of the original TeddyPups business.

Repository: [https://github.com/ramcharan0308/insta-biz-web-clone.git](https://github.com/ramcharan0308/insta-biz-web-clone.git)

Live Website: [https://insta-biz-web-clone.vadthyaramcharan369.workers.dev](https://insta-biz-web-clone.vadthyaramcharan369.workers.dev)
 
---

## 1. Project Overview

The objective was to recreate the TeddyPups web experience faithfully, replicating its custom design system, scroll-driven storytelling, interactive SVG puppy character, and responsive layouts while leveraging a modern Next.js 16 stack.

---

## 2. Features

- **Teddy Mascot & Interactive Rig**: An animated puppy puppet constructed from vector SVG parts (`lib/pup/` and `components/pup/`) with state-driven behaviors including idling, blinking, tail wagging, mouse-directed eye gaze, pet responses (heart bursts), and scripted tricks (woof, tilt, sneeze, peekaboo).
- **Scroll-Linked Character Journey**: On the home page, the puppy mascot steps and hops along designated stops pinned across sections as the user scrolls (`PupJourney.jsx`, `PupStop.jsx`).
- **Paw Cursor & Canvas Footprints**: Desktop mouse tracking with a paw-shaped cursor that shifts on clickable elements, leaving a fading trail of paw prints rendered onto a full-screen canvas (`PawTrailCanvas.jsx`).
- **Scroll-Pinned Puppy Doors**: A hero showcase where puppy doors open and react based on scroll progress with spring physics (`PuppyDoors.jsx`).
- **Puppy Catalogue & Filtering**: Dynamic catalogue supporting breed and origin filters synced with URL search parameters (`/puppies`).
- **Dynamic Puppy Profile Pages**: Statically pre-rendered routes for 42 individual puppies (available and gone-home) using `generateStaticParams` (`/puppies/[slug]`).
- **Media Galleries & Modal Viewer**: Image and video playback with blur placeholders, dominant color tinting, focal-point positioning, and a full-screen modal viewer with touch-swipe and keyboard navigation (`AnimatePresence`).
- **Happy Families Scrapbook**: Photo wall showcasing adopted puppies with polaroid-style borders and adoption notes (`/happy-families`).
- **FAQ Noticeboard**: Interactive question-and-answer board with category filtering and expandable card states (`/faq`).
- **Route Curtain Transitions**: Custom quilted transition curtain that drops and lifts across client navigation events (`RouteCurtain.jsx`).
- **Stationery Contact & Enquiry Experience**: Envelope-styled enquiry forms on puppy detail pages and the contact page that fold and seal into an envelope upon successful form validation (`/contact`).

---

## 3. Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) 16.4.6 (App Router, Turbopack, Cache Components, Partial Prerendering)
- **Library**: [React](https://react.dev/) 19.3.0
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4 with feature-scoped CSS modules
- **Animation**: [Framer Motion](https://www.framer.com/motion/) 14.14.0 (strict DOM component mode via `LazyMotion` and `domMax`)
- **Smooth Scrolling**: [Lenis](https://lenis.darkroom.engineering/) 1.3.26 (synced with Framer Motion frame loop; disabled on touch and reduced-motion preferences)
- **Fonts**: Next.js Google Fonts (`Figtree`, `Fraunces`, `Shantell Sans`)

---

## 4. Local Setup

### Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher

### Installation & Execution

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/ramcharan0308/insta-biz-web-clone.git
   cd insta-biz-web-clone
   npm ci
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. Run linting checks:
   ```bash
   npm run lint
   ```

4. Create a production build:
   ```bash
   npm run build
   ```

5. Preview the production build locally:
   ```bash
   npm run start
   ```

---

## 5. Project Structure

```
.
├── app/                  # Next.js App Router: pages, layouts, metadata, robots, sitemap
│   ├── actions/          # React Server Actions (sendEnquiry)
│   ├── contact/          # Contact page
│   ├── faq/              # FAQ page
│   ├── gone-home/        # Adopted puppies archive
│   ├── happy-families/   # Family scrapbook page
│   ├── how-it-works/     # Adoption process page
│   ├── puppies/          # Puppy catalogue and dynamic [slug] pages
│   ├── globals.css       # Theme tokens, font variables, and root stylesheet
│   ├── layout.js         # Root layout with font imports, navigation, footer, canvas
│   ├── robots.js         # Search engine crawl rules
│   └── sitemap.js        # Sitemap generation for all routes and puppies
├── components/           # React UI components
│   ├── contact/          # Envelope stationery form
│   ├── families/         # Photo scrapbook components
│   ├── faq/              # FAQ cards and search
│   ├── home/             # Hero, puppy doors, story, plane path, review wall
│   ├── layout/           # Header, Footer, RouteCurtain, SmoothScroll, PawTrail
│   ├── media/            # Media wrapper (next/image wrapper with blur placeholders)
│   ├── pup/              # Teddy the mascot (PupBuddy, PupJourney, PupStop)
│   └── puppies/          # Filter controls, grid, puppy card, enquiry form
├── data/                 # Content datasets (puppies, gone-home list, site config, FAQs)
├── lib/                  # Utility functions, media query hooks, SVG path helpers
│   └── pup/              # Mascot bones, joint transforms, poses, tricks, route math
├── public/               # Static assets (images, MP4 videos, SVGs, favicon icons)
├── styles/               # Component- and section-specific CSS files
├── ARCHITECTURE.md       # In-depth architectural breakdown
└── next.config.mjs       # Next.js build configuration (Turbopack, cache components)
```

---

## 6. Key Interactions and Animations

- **Character Rigging (`lib/pup/rig.js`)**: Joint coordinate definitions and limb angles mapped directly to SVG `<path>` and `<g>` elements. Transitions interpolate smooth walk cycles and expressions without external canvas or sprite sheets.
- **Scroll Synchronization (`lib/pup/route.js`)**: Tracks vertical scroll position using Lenis/Framer Motion hooks to translate the mascot across page waypoints.
- **Route Curtain (`components/layout/RouteCurtain.jsx`)**: Intercepts internal link clicks to coordinate a full-height decorative curtain animation before pushing the Next.js router state.
- **Accessible Motion (`MotionConfig reducedMotion="user"`)**: Automatically respects user preferences for reduced motion, bypassing intense transitions and smooth scroll overrides.

---

## 7. Implementation Decisions

- **Server-First Static Generation**: All 42 individual puppy pages are generated at build time using `generateStaticParams`, ensuring fast load times and clean SEO metadata.
- **Strict Lazy Motion**: By wrapping motion components in `<LazyMotion features={domMax} strict>`, Framer Motion bundle size is significantly minimized, keeping execution lightweight.
- **Independent Feature Stylesheets**: Rather than rewriting intricate keyframe animations into utility classes, specific CSS files under `styles/` preserve the original animations, curves, and timings.

For a deeper technical walkthrough of how the system was structured, refer to [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## 8. Testing

Baseline verification steps:
- **Linting**: Checked via `npm run lint` (ESLint 9 / `eslint-config-next`).
- **Type/Prerender Validation**: Checked via `npm run build` with Turbopack, verifying all 56 routes (including 42 dynamic puppy paths) statically prerender without errors.

---

## 9. Cloudflare Deployment

This application is configured for deployment to **Cloudflare Workers** using the official [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) adapter, converting Next.js 16 App Router features (Server Actions, dynamic routes, and caching) into a Cloudflare Workers deployment.

Deployment workflow:
```bash
# Preview build using OpenNext
npm run preview

# Deploy to Cloudflare Workers
npm run deploy
```

Worker project name: `insta-biz-web-clone`

---

## 10. Known Limitations

- **Enquiry Server Action**: The `sendEnquiry` action (`app/actions/enquiry.js`) validates user input and returns a success payload to trigger the envelope-folding animation, but does not currently connect to a third-party email service or CRM provider. Submissions are logged server-side.
- **Reference Media**: Media assets reflect the reference showcase. In a production environment, user enquiries and live media would be bound to a production CMS or object storage bucket (e.g., Cloudflare R2).

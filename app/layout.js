import { Figtree, Fraunces, Shantell_Sans } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import MotionProvider from "@/components/layout/MotionProvider";
import PawTrailCanvas from "@/components/layout/PawTrailCanvas";
import RouteCurtain from "@/components/layout/RouteCurtain";
import SmoothScroll from "@/components/layout/SmoothScroll";
import WhatsAppBar from "@/components/layout/WhatsAppBar";
import { site } from "@/data/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

const shantell = Shantell_Sans({
  subsets: ["latin"],
  axes: ["INFM", "BNCE"],
  variable: "--font-shantell",
});

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Premium teacup puppies in Dubai`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    locale: "en_AE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport = {
  themeColor: "#fffdf8",
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${figtree.variable} ${shantell.variable}`}>
      <body>
        <MotionProvider>
          <RouteCurtain />
          <a
            href="#main"
            className="sr-only-focusable fixed left-4 top-4 z-[100] rounded-full bg-cocoa px-5 py-3 font-semibold text-milk"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="relative pt-[var(--header-h)] outline-none">
            {children}
          </main>
          <Footer />
          <WhatsAppBar />
          <PawTrailCanvas />
          <SmoothScroll />
        </MotionProvider>
      </body>
    </html>
  );
}

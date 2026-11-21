import Image from "next/image";
import Link from "next/link";
import { nav, site } from "@/data/site";
import HeaderBehavior from "./HeaderBehavior";
import MobileMenu from "./MobileMenu";
import NavLink from "./NavLink";

export default function Header() {
  return (
    <HeaderBehavior>
      <div className="tp-header__bar gutter">
        <Link href="/" className="tp-header__brand" aria-label={`${site.name} — home`}>
          <Image src="/brand/logo.png" alt="" width={56} height={56} preload className="tp-header__logo" />
          <span className="font-plush tp-header__name">{site.shortName}</span>
        </Link>
        <nav aria-label="Main" className="tp-header__nav">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} label={item.label} className="tp-nav-link" />
              </li>
            ))}
          </ul>
        </nav>
        <div className="tp-header__end">
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp tp-header__wa"
          >
            WhatsApp us
          </a>
          <MobileMenu whatsappHref={site.whatsapp} phoneDisplay={site.phone} />
        </div>
      </div>
      {/* scalloped hem under the bar */}
      <svg aria-hidden="true" className="tp-header__hem" width="100%" height="14" preserveAspectRatio="none">
        <defs>
          <pattern id="tp-hem" width="44" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 0H44V2A22 11 0 0 1 0 2Z" className="tp-header__hem-fill" />
            <path d="M0 2A22 11 0 0 0 44 2" className="tp-header__hem-line" />
          </pattern>
        </defs>
        <rect width="100%" height="14" fill="url(#tp-hem)" />
      </svg>
    </HeaderBehavior>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PawIcon from "@/components/PawIcon";

export default function NavLink({ href, label, className, onNavigate }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      data-active={active}
      className={className}
      onNavigate={onNavigate}
    >
      <span>{label}</span>
      <PawIcon className="tp-nav-link__paw" />
    </Link>
  );
}

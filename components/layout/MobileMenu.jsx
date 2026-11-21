"use client";

import { useEffect, useRef } from "react";
import PawIcon from "@/components/PawIcon";
import { nav } from "@/data/site";
import { prefersReducedMotion } from "@/lib/media-query";
import NavLink from "./NavLink";

export default function MobileMenu({ whatsappHref, phoneDisplay }) {
  const dialogRef = useRef(null);

  // let the css exit animation play before the dialog actually closes
  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    if (prefersReducedMotion()) {
      dialog.close();
      return;
    }

    dialog.dataset.closing = "true";
    const finish = () => {
      clearTimeout(fallback);
      dialog.removeEventListener("animationend", onAnimationEnd);
      if (dialog.dataset.closing) dialog.close();
    };
    const onAnimationEnd = (event) => event.target === dialog && finish();
    const fallback = setTimeout(finish, 600);
    dialog.addEventListener("animationend", onAnimationEnd);
  };

  useEffect(() => {
    const closeNow = () => dialogRef.current?.close();
    addEventListener("tp:navigate", closeNow);
    return () => removeEventListener("tp:navigate", closeNow);
  }, []);

  return (
    <>
      <button
        type="button"
        className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-cocoa bg-milk px-4 text-[0.95rem] font-semibold lg:hidden"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <PawIcon className="size-4" />
        Menu
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Site menu"
        className="tp-menu m-0 h-dvh max-h-none w-screen max-w-none bg-honey p-0 text-cocoa backdrop:bg-cocoa/40"
        onClick={(event) => event.target === dialogRef.current && close()}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={(event) => delete event.currentTarget.dataset.closing}
      >
        <div className="flex h-full flex-col gutter pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">
          <div className="flex items-center justify-between">
            <span className="font-scrawl text-lg">where to, friend?</span>
            <button type="button" onClick={close} className="h-11 rounded-full bg-cocoa px-5 font-semibold text-milk">
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-10 flex-1">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    label={item.label}
                    onNavigate={close}
                    className="tp-menu-link font-plush block py-2 text-[clamp(2.4rem,11vw,3.4rem)]"
                  />
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3">
            <a href={whatsappHref} className="btn btn-whatsapp w-full" target="_blank" rel="noopener noreferrer">
              WhatsApp us
            </a>
            <p className="text-center text-sm font-medium">{phoneDisplay}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}

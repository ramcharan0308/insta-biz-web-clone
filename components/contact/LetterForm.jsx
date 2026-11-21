"use client";

import { useEffect, useId, useRef, useState } from "react";
import PawIcon from "@/components/PawIcon";
import { sendEnquiry } from "@/app/actions/enquiry";
import { useFormAction } from "@/lib/use-form-action";
import { prefersReducedMotion } from "@/lib/media-query";

// a write-in blank inside the letter's sentence
function Blank({ name, label, error, size = 14, ...input }) {
  return (
    <span className="tp-blank" style={{ "--size": `${size}ch` }}>
      <input
        name={name}
        aria-label={label}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${name}-err` : undefined}
        {...input}
      />
    </span>
  );
}

function Envelope() {
  return (
    <svg viewBox="0 0 160 112" className="tp-post__envelope">
      <rect x="4" y="18" width="152" height="90" rx="6" fill="#fffdf8" stroke="#2a170e" strokeWidth="4" />
      <path d="M6 104 64 62M154 104 96 62" fill="none" stroke="#2a170e" strokeWidth="3" strokeLinecap="round" />
      <path
        className="tp-post__flap"
        d="M6 22 80 74 154 22"
        fill="#fbe3b4"
        stroke="#2a170e"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="72" r="11" fill="#a24a1a" stroke="#2a170e" strokeWidth="3" />
    </svg>
  );
}

function PostBox() {
  return (
    <svg viewBox="0 0 200 260" className="tp-post__box">
      <rect x="86" y="170" width="28" height="86" fill="#5a3a28" stroke="#2a170e" strokeWidth="4" />
      <path
        d="M30 70a70 54 0 0 1 140 0v104H30z"
        fill="#c2622b"
        stroke="#2a170e"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <rect x="58" y="86" width="84" height="14" rx="7" fill="#2a170e" />
      <path d="M44 128h112" stroke="#2a170e" strokeWidth="3" strokeLinecap="round" opacity=".35" />
      <g className="tp-post__flag">
        <path d="M170 120V64" stroke="#2a170e" strokeWidth="5" strokeLinecap="round" />
        <path d="M170 64h22v16h-22" fill="#f2be6b" stroke="#2a170e" strokeWidth="4" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// the same box after the letter is in: shorter, flag up
function SentPostBox() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden className="tp-post__box tp-post__box--sent">
      <rect x="86" y="96" width="28" height="52" fill="#5a3a28" stroke="#2a170e" strokeWidth="4" />
      <path
        d="M30 50a70 44 0 0 1 140 0v52H30z"
        fill="#c2622b"
        stroke="#2a170e"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <rect x="58" y="58" width="84" height="12" rx="6" fill="#2a170e" />
      <path d="M170 92V22" stroke="#2a170e" strokeWidth="5" strokeLinecap="round" />
      <path d="M170 22h22v16h-22" fill="#f2be6b" stroke="#2a170e" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

// header height in px, read from the --header-h custom property (in rem)
const headerHeight = () =>
  16 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;

export default function LetterForm({ puppies, success, whatsappHref }) {
  const { state, pending, onSubmit, ref: formRef } = useFormAction(sendEnquiry, { ok: false });
  // writing -> sealing -> posting -> sent
  const [phase, setPhase] = useState("writing");
  const postRef = useRef(null);
  // holds the card's height while the form is swapped for the animation
  const [lockedHeight, setLockedHeight] = useState();
  const puppySelectId = useId();
  const messageId = useId();
  const sentRef = useRef(null);

  useEffect(() => {
    if (!state.ok) return;

    const timers = prefersReducedMotion()
      ? [setTimeout(() => setPhase("sent"), 0)]
      : [
          setTimeout(() => {
            setLockedHeight(postRef.current?.offsetHeight);
            setPhase("sealing");
          }, 0),
          setTimeout(() => setPhase("posting"), 750),
          setTimeout(() => {
            setLockedHeight(undefined);
            setPhase("sent");
          }, 1750),
        ];

    return () => timers.forEach(clearTimeout);
  }, [state.ok]);

  useEffect(() => {
    const sent = sentRef.current;
    if (phase !== "sent" || !sent) return;

    sent.focus({ preventScroll: true });

    // bring the thank-you note back into view if it ended up under the header
    const top = sent.getBoundingClientRect().top;
    const header = headerHeight();
    if (top < header + 8) {
      scrollBy({ top: top - header - 24, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [phase]);

  useEffect(() => {
    if (!state.ok && state.errors) formRef.current?.querySelector("[aria-invalid=true]")?.focus();
  }, [state, formRef]);

  const errors = state.errors ?? {};
  const listedErrors = Object.entries(errors).filter(([field]) => field !== "website");

  return (
    <div ref={postRef} className="tp-post" data-phase={phase} style={{ minHeight: lockedHeight }}>
      {phase !== "sent" && (
        <form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          className="tp-letterform"
          aria-hidden={phase !== "writing" || undefined}
          inert={phase !== "writing"}
        >
          <span aria-hidden className="tp-letter__stamp">
            <PawIcon className="size-9" />
          </span>
          <p className="font-scrawl tp-letterform__greeting">Dear TeddyPups,</p>

          {state.message && !state.ok && (
            <div role="alert" className="tp-letterform__alert">
              <p className="font-semibold">{state.message}</p>
              {listedErrors.length > 0 && (
                <ul>
                  {listedErrors.map(([field, message]) => (
                    <li key={field} id={`${field}-err`}>
                      {message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <p className="tp-letterform__line">
            my name is{" "}
            <Blank
              name="name"
              label="Your name (required)"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              size={16}
              error={errors.name}
            />
            , and you can reach me on{" "}
            <Blank
              name="phone"
              label="Phone or WhatsApp number with country code (required)"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              size={15}
              placeholder="+971 50 123 4567"
              error={errors.phone}
            />{" "}
            or by email at{" "}
            <Blank
              name="email"
              label="Email (optional)"
              type="email"
              autoComplete="email"
              size={20}
              placeholder="optional"
              error={errors.email}
            />
            .
          </p>

          <p className="tp-letterform__line">
            I live in{" "}
            <Blank
              name="area"
              label="Your area (optional)"
              autoComplete="address-level2"
              maxLength={80}
              size={13}
              placeholder="e.g. Dubai Marina"
              error={errors.area}
            />
            , and I&apos;m curious about{" "}
            <span className="tp-blank tp-blank--select">
              <label htmlFor={puppySelectId} className="sr-only">
                Puppy you&apos;re interested in (optional)
              </label>
              <select id={puppySelectId} name="puppyId" defaultValue="">
                <option value="">any puppy (not sure yet)</option>
                {puppies.map((puppy) => (
                  <option key={puppy.id} value={puppy.id}>
                    {puppy.label}
                  </option>
                ))}
              </select>
            </span>
            .
          </p>

          <label htmlFor={messageId} className="sr-only">
            Your message (optional)
          </label>
          <textarea
            id={messageId}
            name="message"
            rows={4}
            maxLength={2000}
            placeholder="Anything else you'd like to tell us…"
            className="tp-letterform__note"
            aria-invalid={!!errors.message || undefined}
          />

          {/* honeypot */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <div className="tp-letterform__sign">
            <p className="font-scrawl">with love, a future puppy parent</p>
            <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-70">
              {pending ? "Sealing the envelope…" : "Post my letter"}
            </button>
          </div>
        </form>
      )}

      {(phase === "sealing" || phase === "posting") && (
        <div aria-hidden className="tp-post__scene">
          <Envelope />
          <PostBox />
        </div>
      )}

      {phase === "sent" && (
        <div ref={sentRef} tabIndex={-1} role="status" className="tp-post__sent">
          <SentPostBox />
          <p className="font-plush mt-4 text-[2rem]">{success.heading}</p>
          <p className="mx-auto mt-2 max-w-[40ch] text-cocoa-soft">{success.body}</p>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp mt-6">
            WhatsApp us
          </a>
        </div>
      )}
    </div>
  );
}

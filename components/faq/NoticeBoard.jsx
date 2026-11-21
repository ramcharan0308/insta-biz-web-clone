"use client";

import { Fragment, useId, useMemo, useState } from "react";
import PupBuddy from "@/components/pup/PupBuddy";
import RevealScope from "@/components/RevealScope";

const TILTS = [-1.6, 1.2, -0.8, 1.8, -1.2, 0.7, -1.9, 1.4];
const PINS = ["var(--color-toffee)", "var(--color-sky-deep)", "#d9a13c", "#c45a6a"];

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// wraps every match of the search in <mark>
function Highlight({ text, query }) {
  const needle = query.trim();
  if (!needle) return <>{text}</>;

  const parts = text.split(new RegExp(`(${escapeRegExp(needle)})`, "gi"));
  return (
    <>
      {parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

export default function NoticeBoard({ faqs, askHref }) {
  const [openId, setOpenId] = useState(null);
  const [query, setQuery] = useState("");
  const searchId = useId();

  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      needle
        ? faqs.filter((faq) => `${faq.question} ${faq.answer}`.toLowerCase().includes(needle))
        : faqs,
    [faqs, needle],
  );

  return (
    <div className="tp-notes" data-open={openId || needle ? "" : undefined}>
      <aside className="tp-notes__side" aria-label="Find a question">
        <label htmlFor={searchId} className="font-scrawl tp-notes__label">
          sniff out a question
        </label>
        <div className="tp-notes__search">
          <svg viewBox="0 0 24 24" aria-hidden className="tp-notes__lens">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="delivery, Korea, vaccinated…"
            autoComplete="off"
          />
        </div>
        <p className="tp-notes__count" aria-live="polite">
          {query.trim()
            ? `${visible.length} ${visible.length === 1 ? "note" : "notes"} found`
            : `${faqs.length} notes on the board`}
        </p>
        <div className="tp-notes__teddy">
          <span aria-hidden className="tp-notes__bubble font-plush">
            <span className="tp-notes__q">?</span>
            <span className="tp-notes__a">!</span>
          </span>
          <PupBuddy pose="sit" act="tilt" label="Teddy, reading the notes" />
        </div>
        <a href={askHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp tp-notes__ask">
          Ask your own question
        </a>
      </aside>

      <RevealScope className="tp-notes__board">
        <ul className="tp-notes__list">
          {visible.map((faq, i) => {
            // searching for something in an answer unfolds that note
            const unfolded = openId === faq.id || (!!needle && faq.answer.toLowerCase().includes(needle));

            return (
              <li
                key={faq.id}
                className="tp-note"
                data-reveal
                data-unfolded={unfolded || undefined}
                style={{
                  "--tilt": `${TILTS[i % TILTS.length]}deg`,
                  "--pin": PINS[i % PINS.length],
                  "--i": i,
                }}
              >
                <span aria-hidden className="tp-note__pin" />
                <h2 className="tp-note__q">
                  <button
                    type="button"
                    id={`q-${faq.id}`}
                    aria-expanded={unfolded}
                    aria-controls={`a-${faq.id}`}
                    onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                  >
                    <span className="font-plush-text">
                      <Highlight text={faq.question} query={query} />
                    </span>
                    <span aria-hidden className="tp-note__chevron" />
                  </button>
                </h2>
                <div
                  id={`a-${faq.id}`}
                  role="region"
                  aria-labelledby={`q-${faq.id}`}
                  className="tp-note__answer"
                  inert={!unfolded}
                >
                  <div className="tp-note__flap">
                    <p>
                      <Highlight text={faq.answer} query={query} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {!visible.length && (
          <div className="tp-note tp-note--empty">
            <span aria-hidden className="tp-note__pin" />
            <p className="font-plush-text text-[1.2rem] font-bold">No note about “{query.trim()}” yet.</p>
            <p className="mt-2">
              <a href={askHref} target="_blank" rel="noopener noreferrer" className="link-ink">
                Ask us on WhatsApp
              </a>{" "}
              and we&apos;ll answer.
            </p>
          </div>
        )}
      </RevealScope>
    </div>
  );
}

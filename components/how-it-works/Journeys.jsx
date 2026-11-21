"use client";

import { useEffect, useRef, useState } from "react";
import PupBuddy from "@/components/pup/PupBuddy";
import { PlaneIcon, SkylineIcon } from "./icons";
import { stepIcons } from "./step-icons";

const STEP_TINTS = ["#fbe3b4", "#fde6de", "#e3f0fb", "#e6f2df"];

function Postcard({ kind }) {
  if (kind === "imported") {
    return (
      <div aria-hidden className="tp-postcard tp-postcard--sky">
        <svg viewBox="0 0 320 150" className="tp-postcard__route" preserveAspectRatio="none">
          <path d="M28 128C90 20 230 20 292 118" />
        </svg>
        <PlaneIcon className="tp-postcard__plane" />
        <span className="font-scrawl tp-postcard__from">Europe · Korea</span>
        <span className="font-scrawl tp-postcard__to">Dubai</span>
      </div>
    );
  }

  return (
    <div aria-hidden className="tp-postcard">
      <span className="tp-postcard__sun" />
      <SkylineIcon className="tp-postcard__city" />
      <span className="font-scrawl tp-postcard__to tp-postcard__to--left">Downtown Dubai</span>
    </div>
  );
}

export default function Journeys({ journeys }) {
  const [active, setActive] = useState(journeys[0]?.key ?? "");
  // panels all render on the server, the inactive one only hides once we're hydrated
  const [ready, setReady] = useState(false);
  const tabs = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const activeIndex = Math.max(0, journeys.findIndex((journey) => journey.key === active));

  const focusTab = (index) => {
    const wrapped = (index + journeys.length) % journeys.length;
    setActive(journeys[wrapped].key);
    tabs.current[wrapped]?.focus();
  };

  return (
    <section className="tp-journeys" aria-labelledby="two-ways-title" data-ready={ready || undefined}>
      <div className="tp-journeys__top">
        <div>
          <p className="font-scrawl tp-journeys__kicker">choose your way</p>
          <h2 id="two-ways-title" className="font-plush text-big">
            Two ways home
          </h2>
        </div>
        <div className="tp-journeys__pick">
          <div
            role="tablist"
            aria-label="Ways to bring your puppy home"
            className="tp-switch"
            style={{ "--at": activeIndex, "--n": journeys.length }}
          >
            <span aria-hidden className="tp-switch__thumb" />
            {journeys.map((journey, i) => (
              <button
                key={journey.key}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`tab-${journey.key}`}
                aria-selected={active === journey.key}
                aria-controls={`panel-${journey.key}`}
                tabIndex={active === journey.key ? 0 : -1}
                onClick={() => setActive(journey.key)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") focusTab(i + 1);
                  if (e.key === "ArrowLeft") focusTab(i - 1);
                }}
                className="tp-switch__tab"
              >
                <span className="font-plush tp-switch__label">{journey.label}</span>
                <span className="tp-switch__hint">{journey.hint}</span>
              </button>
            ))}
          </div>
          <PupBuddy
            pose="sit"
            act="tilt"
            className="tp-journeys__teddy"
            label="Teddy, waiting to see which way you pick"
          />
        </div>
      </div>

      {journeys.map((journey) => (
        <div
          key={journey.key}
          role="tabpanel"
          id={`panel-${journey.key}`}
          aria-labelledby={`tab-${journey.key}`}
          hidden={ready && active !== journey.key}
          className="tp-journey"
        >
          <div className="tp-journey__head">
            <div>
              <h3 className="font-plush tp-journey__title">{journey.heading}</h3>
              {journey.body && <p className="text-lede mt-4 text-[var(--ink-soft)]">{journey.body}</p>}
              {journey.note && <p className="font-scrawl mt-4 text-toffee-ink">{journey.note}</p>}
            </div>
            <Postcard kind={journey.key} />
          </div>
          <ol className="tp-steps">
            {journey.steps.map((step, i) => (
              <li
                key={step.title}
                className="tp-step"
                style={{ "--i": i, "--tint": STEP_TINTS[i % STEP_TINTS.length] }}
              >
                <span aria-hidden className="tp-step__icon">
                  {(stepIcons[journey.key] ?? stepIcons.local)[i % 4]}
                </span>
                <span className="tp-step__num font-plush">Step {i + 1}</span>
                <h4 className="font-plush-text tp-step__title">{step.title}</h4>
                <p className="tp-step__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

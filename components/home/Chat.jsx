"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Media from "@/components/media/Media";
import PupStop from "@/components/pup/PupStop";
import { useMediaQuery, useReducedMotion } from "@/lib/media-query";
import { PAW_PATH } from "@/lib/paw";
import { cuePup } from "@/lib/pup/cue";
import Scene from "./Scene";

function VideoBubble({ media }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="tp-msg tp-msg--them tp-msg--media">
      <div className="tp-clip">
        <video
          ref={videoRef}
          src={media.url}
          poster={media.poster?.url}
          muted
          loop
          playsInline
          preload="none"
          aria-label={media.alt || "A puppy video"}
          onEnded={() => setPlaying(false)}
        />
        <button
          type="button"
          className="tp-clip__play"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            {playing ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

function RouteDoodle() {
  return (
    <svg viewBox="0 0 220 70" className="tp-route" aria-hidden>
      <path d="M14 52 C 60 6, 120 70, 170 28" className="tp-route__line" />
      <circle cx="14" cy="52" r="5" className="tp-route__dot" />
      <path d="M164 32 l12 -12 l12 12 v14 h-24 z" className="tp-route__home" />
      <path d="M176 42 c-2-3-7-2-6 2c1 3 6 5 6 5s5-2 6-5c1-4-4-5-6-2z" className="tp-route__heart" />
      <path d={PAW_PATH} transform="translate(70 22) scale(.3) rotate(70 32 32)" className="tp-route__paw" />
      <path d={PAW_PATH} transform="translate(104 38) scale(.3) rotate(100 32 32)" className="tp-route__paw" />
    </svg>
  );
}

// The journey steps on the left, told again as a WhatsApp chat on the right.
// On wide screens each step "arrives" in the chat as you scroll to it.
export default function Chat({ section, tone, business, greeting, whatsappHref, breeds }) {
  const steps = section.data.items ?? [];
  const photos = section.media.filter((item) => item.kind === "image").slice(0, 4);
  const video = section.media.find((item) => item.kind === "video") ?? null;
  const wide = useMediaQuery("(min-width: 1024px)");
  const still = useReducedMotion() || !wide;
  const [reached, setReached] = useState(-1);
  const [typing, setTyping] = useState(false);
  const stepsRef = useRef(null);
  const screenRef = useRef(null);
  const current = still ? steps.length - 1 : reached;

  useEffect(() => {
    if (still || !stepsRef.current) return;
    const items = [...stepsRef.current.children];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setReached(items.indexOf(entry.target));
        }
      },
      { rootMargin: "-28% 0px -62% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [still, steps.length]);

  const lastReached = useRef(-1);

  useEffect(() => {
    if (still) return;
    const forward = reached > lastReached.current;
    lastReached.current = reached;
    if (!forward || reached < 0) return;

    setTyping(true);
    const timer = setTimeout(() => {
      setTyping(false);
      const group = screenRef.current?.querySelector(`[data-step="${reached}"]`);
      if (group) {
        cuePup({
          look: group,
          secs: 1.4,
          say: reached === 1 ? "ooh, photos!" : reached === 2 ? "home soon!" : undefined,
        });
      }
    }, 750);
    return () => clearTimeout(timer);
  }, [reached, still]);

  return (
    <Scene tone={tone} aria-labelledby="journey-title" className="tp-chat">
      <div className="tp-chat__grid gutter" data-pin-range>
        <div className="tp-chat__story">
          <h2 id="journey-title" className="font-plush text-huge">
            {section.heading}
          </h2>
          {section.body && <p className="text-lede mt-5 max-w-[42ch] text-[var(--ink-soft)]">{section.body}</p>}
          <ol ref={stepsRef} className="tp-chat__steps">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="tp-chat__step"
                data-active={index === current || undefined}
                data-done={index < current || undefined}
              >
                <span className="tp-chat__num font-plush" aria-hidden>
                  {index + 1}
                </span>
                <h3 className="font-plush tp-chat__title">{step.title}</h3>
                <p className="tp-chat__text">{step.text}</p>
              </li>
            ))}
          </ol>
          {section.data.ctaLabel && (
            <Link href={section.data.ctaHref ?? "/how-it-works"} className="btn btn-ghost tp-chat__cta">
              {section.data.ctaLabel}
            </Link>
          )}
        </div>
        <div className="tp-chat__side">
          <div className="tp-phone" aria-label={`A WhatsApp conversation with ${business}`} role="group">
            <div className="tp-phone__bar">
              <Image src="/brand/logo.png" alt="" width={40} height={40} className="tp-phone__avatar" />
              <span>
                <span className="tp-phone__name">{business}</span>
                <span className="tp-phone__status">{typing ? "typing…" : "online"}</span>
              </span>
            </div>
            <div ref={screenRef} className="tp-phone__screen">
              <p className="tp-msg tp-msg--me">{greeting}</p>
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="tp-msg-group"
                  data-step={index}
                  data-show={index < current || (index === current && !typing) ? "true" : "false"}
                >
                  {index === 0 && breeds.length > 0 && (
                    <div className="tp-msg tp-msg--them">
                      <p>{step.text}</p>
                      <ul className="tp-chips" aria-label="Breeds we have now">
                        {breeds.slice(0, 6).map((breed) => (
                          <li key={breed.slug}>
                            <Link href={`/puppies?breed=${breed.slug}`}>{breed.name}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {index === 1 && (
                    <>
                      {photos.length > 0 && (
                        <div className="tp-msg tp-msg--them tp-msg--media">
                          <div className="tp-snaps">
                            {photos.map((photo) => (
                              <span key={photo.id} className="tp-snaps__one">
                                <Media media={photo} sizes="9rem" />
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {video && <VideoBubble media={video} />}
                      <p className="tp-msg tp-msg--them">{step.text}</p>
                    </>
                  )}
                  {index === 2 && (
                    <div className="tp-msg tp-msg--them">
                      <p>{step.text}</p>
                      <RouteDoodle />
                    </div>
                  )}
                  {index > 2 && <p className="tp-msg tp-msg--them">{step.text}</p>}
                  {index === 0 && breeds.length === 0 && <p className="tp-msg tp-msg--them">{step.text}</p>}
                </div>
              ))}
              <p className="tp-typing" data-show={typing ? "true" : "false"} aria-hidden>
                <span />
                <span />
                <span />
              </p>
            </div>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="tp-phone__compose">
              <span>Say hello on WhatsApp</span>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M3 20l18-8L3 4v6l12 2-12 2z" />
              </svg>
            </a>
          </div>
          <PupStop pose="sit" facing="right" className="tp-chat__teddy" />
        </div>
      </div>
    </Scene>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Media from "@/components/media/Media";
import { prefersReducedMotion } from "@/lib/media-query";

// [left %, width rem, how far the pup peeks over the quilt, tilt deg]
const SEATS = [
  [9, 8.6, 0.62, -5],
  [22.5, 10.4, 0.8, 3],
  [35, 9.2, 0.7, -2],
  [65, 9.4, 0.74, 3],
  [77.5, 10.6, 0.82, -3],
  [91, 8.4, 0.6, 4],
];

// gaps between pops, uneven so it never feels like a metronome
const BEATS = [1900, 2500, 1700, 2300, 2000, 2800, 1800];

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const seatStyle = (seat) => {
  const [x, width, peek, tilt] = SEATS[seat];
  return {
    "--x": `${x}%`,
    "--w": `${width}rem`,
    "--peek": peek,
    "--tilt": `${tilt}deg`,
    "--i": seat,
  };
};

// Puppies peeking over the hero quilt. Every couple of seconds one ducks and
// pops back up, swapped for a friend waiting off-stage when there are more
// puppies than seats.
export default function HeroLineup({ friends }) {
  const seatCount = Math.min(SEATS.length, friends.length);
  const [seated, setSeated] = useState(() => friends.slice(0, seatCount).map((_, i) => i));
  const [moves, setMoves] = useState({});
  const [popped, setPopped] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [nextUp, setNextUp] = useState(friends.length > seatCount ? seatCount : null);
  const listRef = useRef(null);
  const wingsRef = useRef(null);
  const seatedRef = useRef(seated);

  useEffect(() => {
    seatedRef.current = seated;
  }, [seated]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !seatCount || prefersReducedMotion()) return;

    const rotating = friends.length > seatCount;
    const scene = list.closest("[data-pup-scene]");
    let visible = true;
    let quietUntil = 0;
    let alive = true;

    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(list);

    // hold still while the visitor is scrolling or reaching for a pup
    const hush = () => (quietUntil = performance.now() + 1200);
    addEventListener("scroll", hush, { passive: true });
    addEventListener("pointerdown", hush, { passive: true });
    list.addEventListener("pointerover", hush, { passive: true });

    const benched = friends.map((_, i) => i).filter((i) => !seatedRef.current.includes(i));
    let queue = benched.includes(seatCount)
      ? [seatCount, ...shuffle(benched.filter((i) => i !== seatCount))]
      : shuffle(benched);
    let seatOrder = [];
    let lastSeat = -1;
    let beat = 0;
    let timers = [];
    let waits = 0;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    const tick = () => {
      const onStage =
        !document.hidden && visible && performance.now() > quietUntil && scene?.dataset.here !== "false";
      if (!onStage) return later(tick, 900);
      if (!rotating) return swap();

      if (!queue.length) {
        queue = shuffle(friends.map((_, i) => i).filter((i) => !seatedRef.current.includes(i)));
      }

      // only swap once the next friend's photo is decoded, so they never pop up blank
      const wings = wingsRef.current;
      const photo = wings?.dataset.for === String(queue[0]) ? wings.querySelector("img") : null;
      if (!photo || !photo.complete || !photo.naturalWidth) {
        if (++waits < 15) return later(tick, 400);
        queue.push(queue.shift());
        setNextUp(queue[0] ?? null);
        waits = 0;
        return later(tick, 800);
      }
      waits = 0;
      photo.decode().then(swap, swap);
    };

    const swap = () => {
      if (!seatOrder.length) {
        const showing = [...list.children]
          .map((seat, i) => (seat.getClientRects().length ? i : -1))
          .filter((i) => i >= 0);
        seatOrder = shuffle(showing).filter(
          (seat, i, all) => !(i === 0 && seat === lastSeat && all.length > 1),
        );
      }

      const seat = seatOrder.shift();
      if (seat === undefined) return later(tick, 2000);
      lastSeat = seat;
      const incoming = rotating ? queue.shift() : null;

      setMoves((all) => ({ ...all, [seat]: "duck" }));
      later(() => {
        if (rotating) {
          const outgoing = seatedRef.current[seat];
          setSeated((all) => all.map((friend, i) => (i === seat ? incoming : friend)));
          queue.push(outgoing);
          setNextUp(queue[0] ?? null);
        }
        setMoves((all) => ({ ...all, [seat]: "pop" }));
        setPopped(seat);
        later(() => setPopped((current) => (current === seat ? null : current)), 1800);
        later(() => setMoves((all) => ({ ...all, [seat]: undefined })), 700);
      }, 360);
      later(tick, BEATS[beat++ % BEATS.length]);
    };

    if (rotating) setNextUp(queue[0] ?? null);

    // start once the opening peek-up animation has played out
    const peeks = [...list.querySelectorAll(".tp-lineup__pup")]
      .flatMap((pup) => pup.getAnimations())
      .filter((animation) => animation.animationName === "tp-peek");
    const start = () => alive && later(tick, 250);
    Promise.all(peeks.map((animation) => animation.finished)).then(start, start);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      timers = [];
      observer.disconnect();
      removeEventListener("scroll", hush);
      removeEventListener("pointerdown", hush);
      list.removeEventListener("pointerover", hush);
    };
  }, [friends, seatCount]);

  if (!seatCount) return null;

  const unhover = (seat) => () => setHovered((current) => (current === seat ? null : current));

  return (
    <>
      <ul ref={listRef} className="tp-lineup" aria-label="Some of the puppies in our showroom">
        {seated.map((friendIndex, seat) => {
          const friend = friends[friendIndex];
          return (
            <li key={seat} className="tp-lineup__seat" style={seatStyle(seat)}>
              <Link
                href={`/puppies/${friend.slug}`}
                className="tp-lineup__pup"
                data-pup-friend
                data-state={moves[seat]}
                aria-label={`Meet ${friend.displayName}, ${friend.breed}`}
                onPointerEnter={() => setHovered(seat)}
                onPointerLeave={unhover(seat)}
                onFocus={() => setHovered(seat)}
                onBlur={unhover(seat)}
              >
                <span className="tp-lineup__photo">
                  <Media key={friend.id} media={friend.cover} sizes="11rem" preload={seat < 2} eager />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul aria-hidden className="tp-lineup tp-lineup--tags">
        {seated.map((friendIndex, seat) => (
          <li key={seat} className="tp-lineup__seat" style={seatStyle(seat)}>
            <span
              className="tp-lineup__ghost"
              data-state={moves[seat]}
              data-tag={popped === seat || hovered === seat ? "show" : undefined}
            >
              <span className="tp-lineup__name font-scrawl">{friends[friendIndex].displayName}</span>
            </span>
          </li>
        ))}
      </ul>
      {nextUp !== null && (
        <span ref={wingsRef} aria-hidden className="tp-lineup__wings" data-for={nextUp}>
          <Media media={friends[nextUp].cover} sizes="11rem" alt="" eager />
        </span>
      )}
    </>
  );
}

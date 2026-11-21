import Link from "next/link";
import Twinkles from "@/components/layout/Twinkles";
import PupStop from "@/components/pup/PupStop";
import Scene from "./Scene";

const STARS = [
  [8, 12, 1.8],
  [22, 30, 1],
  [41, 8, 1.4],
  [57, 22, 0.9],
  [72, 6, 1.6],
  [88, 18, 1.2],
  [95, 42, 1],
  [4, 58, 1.2],
  [34, 70, 0.8],
  [63, 84, 1.1],
  [83, 66, 1.4],
];

const STAR_PATH =
  "M20 3c1.6 9.4 7.6 15.4 17 17-9.4 1.6-15.4 7.6-17 17-1.6-9.4-7.6-15.4-17-17 9.4-1.6 15.4-7.6 17-17z";

// Night time: a few common questions under the stars, the pup tilting his head at them.
export default function Questions({ tone, faqs }) {
  return (
    <Scene tone={tone} className="tp-night" aria-labelledby="questions-title">
      <Twinkles stars={STARS} size={9} className="tp-night__stars" />
      <div className="tp-night__grid gutter">
        <div className="tp-night__intro">
          <h2 id="questions-title" className="font-plush text-huge">
            Questions, answered
          </h2>
          <Link href="/faq" className="btn btn-ghost tp-night__cta">
            Read all questions
          </Link>
          <div className="tp-night__pup">
            <span aria-hidden className="tp-night__wonder font-plush">
              ?
            </span>
            <PupStop pose="sit" facing="right" act="tilt" className="tp-night__teddy" />
          </div>
        </div>
        <dl className="tp-night__list">
          {faqs.map((faq, i) => (
            <div key={faq.id} className="tp-qa" data-pup-look={i < 2 ? "" : undefined}>
              <dt className="font-plush tp-qa__q">
                <svg viewBox="0 0 40 40" className="tp-qa__star" aria-hidden>
                  <path d={STAR_PATH} fill="currentColor" />
                </svg>
                {faq.question}
              </dt>
              <dd className="tp-qa__a">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Scene>
  );
}

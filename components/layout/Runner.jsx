import {
  BLUSH,
  COLLAR,
  CREAM,
  FUR,
  FUR_SHADE,
  GROUND_Y,
  INK,
  JOINTS,
  LEGS,
  PARTS,
  VIEW_H,
  VIEW_W,
  toes,
} from "@/lib/pup/rig";

const ink = {
  stroke: INK,
  strokeWidth: 3.4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
const line = { ...ink, fill: "none" };

function Leg({ className, at, d, length, fill }) {
  const [x, y] = at;

  return (
    <g className={`tp-runner__leg ${className}`} style={{ transformOrigin: `${x}px ${y}px` }}>
      <g transform={`translate(${x} ${y})`}>
        <path d={`${d}Z`} fill={fill} />
        <path d={d} {...line} />
        <path d={toes(length)} {...line} strokeWidth={2.4} />
      </g>
    </g>
  );
}

// the curtain's dog: same rig as teddy, legs animated by css
export default function Runner({ className = "" }) {
  const [tailX, tailY] = JOINTS.tailBase;

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={`tp-runner ${className}`}
      aria-hidden
      focusable="false"
      style={{ overflow: "visible" }}
    >
      <ellipse cx={150} cy={GROUND_Y + 2} rx={86} ry={7} fill={INK} opacity={0.12} className="tp-runner__shadow" />
      <g className="tp-runner__body">
        <Leg className="tp-runner__leg--bf" at={JOINTS.hipF} d={LEGS.backFar} length={GROUND_Y - 192} fill={FUR_SHADE} />
        <Leg className="tp-runner__leg--ff" at={JOINTS.shoulderF} d={LEGS.frontFar} length={GROUND_Y - 192} fill={FUR_SHADE} />
        <g className="tp-runner__tail" style={{ transformOrigin: `${tailX}px ${tailY}px` }}>
          <path d={PARTS.tailStem} {...line} strokeWidth={9} />
          <path d={PARTS.tailStem} stroke={FUR} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={PARTS.tail} fill={FUR} {...ink} />
        </g>
        <Leg className="tp-runner__leg--bn" at={JOINTS.hipN} d={LEGS.back} length={GROUND_Y - 194} fill={FUR} />
        <path d={PARTS.body} fill={FUR} {...ink} />
        <path d={PARTS.chest} fill={FUR} {...ink} />
        <Leg className="tp-runner__leg--fn" at={JOINTS.shoulderN} d={LEGS.front} length={GROUND_Y - 194} fill={FUR} />
        <g className="tp-runner__head">
          <path d={PARTS.collar} fill={COLLAR} {...ink} strokeWidth={3} />
          <path d={PARTS.tag} fill={CREAM} {...ink} strokeWidth={2.4} />
          <path
            d={PARTS.earL}
            fill={FUR_SHADE}
            {...ink}
            className="tp-runner__ear"
            style={{ transformOrigin: "174px 82px" }}
          />
          <path
            d={PARTS.earR}
            fill={FUR_SHADE}
            {...ink}
            className="tp-runner__ear tp-runner__ear--r"
            style={{ transformOrigin: "250px 82px" }}
          />
          <path d={PARTS.head} fill={FUR} {...ink} />
          <path d={PARTS.topknot} fill={FUR} {...ink} strokeWidth={3} />
          <path d={PARTS.muzzle} fill={CREAM} />
          <circle cx={181} cy={116} r={7} fill={BLUSH} opacity={0.85} />
          <circle cx={243} cy={116} r={7} fill={BLUSH} opacity={0.85} />
          {/* happy squinting eyes while it runs */}
          <path d="M186.5 101 Q194 91.5 201.5 101 M222.5 101 Q230 91.5 237.5 101" {...line} />
          <path d={PARTS.nose} fill={INK} />
          <path d={PARTS.mouth} {...line} strokeWidth={3} />
          <path d={PARTS.tongue} fill="#e98c8c" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

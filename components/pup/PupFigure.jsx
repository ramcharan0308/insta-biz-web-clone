import {
  BLUSH,
  COLLAR,
  CREAM,
  EYE_Y,
  FUR,
  FUR_SHADE,
  GROUND_Y,
  INK,
  LEGS,
  PARTS,
  POSES,
  VIEW_H,
  VIEW_W,
  rigTransforms,
  toes,
} from "@/lib/pup/rig";

const outline = {
  stroke: INK,
  strokeWidth: 3.4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
const line = { ...outline, fill: "none" };

function Leg({ part, d, length, fill, transform, opacity }) {
  return (
    <g data-p={part} transform={transform} opacity={opacity}>
      <path d={`${d}Z`} fill={fill} />
      <path d={d} {...line} />
      <path d={toes(length)} {...line} strokeWidth={2.4} />
    </g>
  );
}

function Eyes() {
  return (
    <>
      <ellipse cx={194} cy={EYE_Y} rx={7.4} ry={8.6} fill={INK} />
      <ellipse cx={230} cy={EYE_Y} rx={7.4} ry={8.6} fill={INK} />
      <circle cx={196.6} cy={EYE_Y - 3.4} r={2.7} fill="#fff" />
      <circle cx={232.6} cy={EYE_Y - 3.4} r={2.7} fill="#fff" />
      <circle cx={192} cy={EYE_Y + 3.2} r={1.2} fill="#fff" />
      <circle cx={228} cy={EYE_Y + 3.2} r={1.2} fill="#fff" />
    </>
  );
}

// Teddy drawn in a single pose. PupDriver finds the parts by data-p and animates them.
export default function PupFigure({ pose = "sit", facing = "right", className, label, style }) {
  const rig = rigTransforms(POSES[pose]);
  const flip = facing === "left" ? `translate(${VIEW_W} 0) scale(-1 1)` : undefined;

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      style={{ overflow: "visible", ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
      focusable="false"
    >
      <g data-p="root" transform={flip}>
        <ellipse
          data-p="shadow"
          {...PARTS.shadow}
          fill={INK}
          opacity={rig.shadowOpacity}
          transform={rig.shadow}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />

        <g data-p="body" transform={rig.body} opacity={rig.side}>
          <Leg
            part="bf"
            d={LEGS.backFar}
            length={GROUND_Y - 192}
            fill={FUR_SHADE}
            transform={rig.bf}
            opacity={rig.backLegs}
          />
          <Leg part="ff" d={LEGS.frontFar} length={GROUND_Y - 192} fill={FUR_SHADE} transform={rig.ff} />
          <g data-p="tail" transform={rig.tail}>
            <path d={PARTS.tailStem} {...line} strokeWidth={9} />
            <path d={PARTS.tailStem} stroke={FUR} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={PARTS.tail} fill={FUR} {...outline} />
          </g>
          <Leg
            part="bn"
            d={LEGS.back}
            length={GROUND_Y - 194}
            fill={FUR}
            transform={rig.bn}
            opacity={rig.backLegs}
          />
          <path d={PARTS.body} fill={FUR} {...outline} />
          <path d={PARTS.chest} fill={FUR} {...outline} />
          <Leg part="fn" d={LEGS.front} length={GROUND_Y - 194} fill={FUR} transform={rig.fn} />
        </g>

        <g data-p="haunch" opacity={rig.haunchOpacity} transform={rig.haunch}>
          <path d={PARTS.haunch} fill={FUR} {...outline} />
          <path d={PARTS.haunchPaw} fill={FUR} {...outline} />
          <path d="M132 222v5M139 222v5" {...line} strokeWidth={2.4} />
        </g>

        <g data-p="head" transform={rig.head}>
          <path d={PARTS.collar} fill={COLLAR} {...outline} strokeWidth={3} />
          <path d={PARTS.tag} fill={CREAM} {...outline} strokeWidth={2.4} />
          <path data-p="earL" d={PARTS.earL} fill={FUR_SHADE} {...outline} transform={rig.earL} />
          <path data-p="earR" d={PARTS.earR} fill={FUR_SHADE} {...outline} transform={rig.earR} />
          <path d={PARTS.head} fill={FUR} {...outline} />
          <path d={PARTS.topknot} fill={FUR} {...outline} strokeWidth={3} />
          <path d={PARTS.muzzle} fill={CREAM} />
          <circle cx={181} cy={116} r={7} fill={BLUSH} opacity={0.85} />
          <circle cx={243} cy={116} r={7} fill={BLUSH} opacity={0.85} />
          <g data-p="eyes" transform={rig.eyes}>
            <g data-p="open" opacity={rig.openEyes}>
              <g data-p="blink" transform={rig.blink}>
                <Eyes />
              </g>
            </g>
          </g>
          <path
            data-p="happy"
            d="M186.5 101 Q194 91.5 201.5 101 M222.5 101 Q230 91.5 237.5 101"
            {...line}
            opacity={rig.happyEyes}
          />
          <path
            data-p="shut"
            d="M186.5 97 Q194 103.5 201.5 97 M222.5 97 Q230 103.5 237.5 97"
            {...line}
            opacity={rig.shutEyes}
          />
          <path d={PARTS.nose} fill={INK} />
          <path d={PARTS.mouth} {...line} strokeWidth={3} />
          <path
            data-p="tongue"
            d={PARTS.tongue}
            fill="#e98c8c"
            stroke={INK}
            strokeWidth={2.2}
            strokeLinejoin="round"
            opacity={rig.tongue}
          />
          <g data-p="mouth" opacity={rig.mouth}>
            <path d={PARTS.mouthOpen} fill="#6b2a1c" {...outline} strokeWidth={2.6} />
            <path
              d="M206.5 133.5 Q212 130 217.5 133.5 Q215 138 212 138 Q209 138 206.5 133.5 Z"
              fill="#e98c8c"
            />
          </g>
        </g>

        <g data-p="ledge" opacity={rig.ledge}>
          <path d={PARTS.ledgePaws} fill={FUR} {...outline} />
          <path d={PARTS.ledgeToes} {...line} strokeWidth={2.4} />
        </g>
      </g>
    </svg>
  );
}

import PupBuddy from "@/components/pup/PupBuddy";

// A spot on the page where the travelling pup (PupJourney) stops. Without the
// journey running, the buddy inside just sits here on his own.
export default function PupStop({
  pose,
  facing = "right",
  act,
  behind = false,
  lane = false,
  className = "",
  style,
  label,
}) {
  return (
    <div
      data-pup-stop
      data-pose={pose}
      data-facing={facing}
      data-act={act}
      data-behind={behind || undefined}
      data-lane={lane || undefined}
      className={`pup-stop ${className}`}
      style={style}
    >
      <PupBuddy pose={pose} facing={facing} label={label} asStop />
    </div>
  );
}

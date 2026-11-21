const STAR = "M20 3c1.6 9.4 7.6 15.4 17 17-9.4 1.6-15.4 7.6-17 17-1.6-9.4-7.6-15.4-17-17 9.4-1.6 15.4-7.6 17-17z";

// stars: [left %, top %, scale]; size is the base width in px each scale multiplies
export default function Twinkles({ stars, size, className = "absolute inset-0" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      {stars.map(([left, top, scale], i) => (
        <svg
          key={i}
          viewBox="0 0 40 40"
          className="tp-twinkle absolute text-honey"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: `${scale * size}px`,
            animationDelay: `${(i * 0.4).toFixed(2)}s`,
          }}
          aria-hidden="true"
        >
          <path d={STAR} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

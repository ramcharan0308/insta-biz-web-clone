const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function HealthIcon({ className, style }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path
        d="M32 54C16 43 8 34 8 24c0-7 5.4-12 12-12 5 0 9 3 12 7 3-4 7-7 12-7 6.6 0 12 5 12 12 0 10-8 19-24 30z"
        {...line}
      />
      <path d="M22 30h7l3-7 4 13 3-6h7" {...line} />
    </svg>
  );
}

export function CargoIcon({ className, style }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path d="M6 36l22-3 12-17h6l-6 17 12-1 6-7h3l-2 10 2 10h-3l-6-7-12-1 6 17h-6L28 37 6 36z" {...line} />
      <path d="M8 50c10 4 20 4 30 0" {...line} strokeDasharray="2 7" />
    </svg>
  );
}

export function ChatIcon({ className, style }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path d="M10 14h44v28H30l-12 10v-10h-8z" {...line} />
      <path d="M22 28h0M32 28h0M42 28h0" {...line} strokeWidth={5} />
    </svg>
  );
}

export function PlaneIcon({ className, style }) {
  return (
    <svg viewBox="0 0 64 40" className={className} style={style} aria-hidden>
      <path
        d="M4 22l20-2 12-14h6l-6 14 14-1 6-7h4l-3 10 3 10h-4l-6-7-14-1 6 14h-6L24 24 4 22z"
        {...line}
        fill="#fffdf8"
        strokeWidth={2.6}
      />
    </svg>
  );
}

export function SkylineIcon({ className, style }) {
  return (
    <svg viewBox="0 0 300 120" className={className} style={style} aria-hidden>
      <path
        d="M4 116h292M20 116V78h16v38M44 116V60h18v56M70 116V84h12v32M150 116V36l4-6v-14l3-4 3 4v14l4 6v80M118 116V70l12-8v54M174 116V64l14 8v44M200 116V82h18v34M226 116V56h14v60M248 116V88h22v28"
        {...line}
        strokeWidth={2.6}
      />
    </svg>
  );
}

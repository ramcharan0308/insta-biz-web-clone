// Builds a rotated ellipse as four cubic curves, used for the toe beans.
function ellipse(cx, cy, rx, ry, deg) {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const k = 0.5523;
  const pt = (x, y) => `${(cx + x * cos - y * sin).toFixed(2)} ${(cy + x * sin + y * cos).toFixed(2)}`;

  return (
    `M${pt(rx, 0)}` +
    `C${pt(rx, k * ry)} ${pt(k * rx, ry)} ${pt(0, ry)}` +
    `C${pt(-k * rx, ry)} ${pt(-rx, k * ry)} ${pt(-rx, 0)}` +
    `C${pt(-rx, -k * ry)} ${pt(-k * rx, -ry)} ${pt(0, -ry)}` +
    `C${pt(k * rx, -ry)} ${pt(rx, -k * ry)} ${pt(rx, 0)}Z`
  );
}

const PAD =
  "M32 30.5c-7.6 0-15.6 8.3-15.6 15.5 0 5.4 4.2 8.3 9.2 8.3 2.6 0 4.5-1.1 6.4-1.1s3.8 1.1 6.4 1.1c5 0 9.2-2.9 9.2-8.3 0-7.2-8-15.5-15.6-15.5z";

// One paw print on a 64x64 grid, shared by the cursor trail, curtain and doodles.
export const PAW_PATH =
  PAD +
  ellipse(14.6, 29.2, 5.3, 6.9, -28) +
  ellipse(24.2, 16.6, 5.5, 7.3, -10) +
  ellipse(39.8, 16.6, 5.5, 7.3, 10) +
  ellipse(49.4, 29.2, 5.3, 6.9, 28);

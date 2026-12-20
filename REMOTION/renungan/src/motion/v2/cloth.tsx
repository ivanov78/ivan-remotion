import { useLocalMs } from "../time";
type Point = { x: number; y: number; px: number; py: number };
const cols = 5,
  rows = 17,
  dx = 19,
  dy = 21;
let previous: { wind: number; step: number; points: Point[] } | undefined;
// Pasang sisi atas. Tautan diagonal menjaga bentuk tenun saat berayun.
export function clothAt(seconds: number, wind = 1) {
  const step = Math.max(0, Math.round(seconds * 60));
  const resume =
    previous?.wind === wind && previous.step <= step ? previous : undefined;
  const mesh: Point[] = resume
    ? resume.points.map((p) => ({ ...p }))
    : Array.from({ length: cols * rows }, (_, k) => {
        const x = (k % cols) * dx,
          y = Math.floor(k / cols) * dy;
        return { x, y, px: x, py: y };
      });
  const links: [number, number, number][] = [];
  for (let k = cols; k < mesh.length; k++) {
    links.push([k, k - cols, dy]);
    if (k % cols)
      links.push([k, k - 1, dx], [k, k - cols - 1, Math.hypot(dx, dy)]);
    if (k % cols < cols - 1) links.push([k, k - cols + 1, Math.hypot(dx, dy)]);
  }
  // Lompatan mundur mengulang simulasi dari awal, selalu 60 Hz.
  for (let n = (resume?.step ?? 0) + 1; n <= step; n++) {
    for (let k = cols; k < mesh.length; k++) {
      const p = mesh[k],
        { x, y } = p;
      const gust =
        0.43 +
        0.27 * Math.sin(n / 26 - y / 90) +
        0.15 * Math.sin(n / 11 + x / 71);
      p.x += (x - p.px) * 0.961 - (wind * gust * y) / 270;
      p.y += (y - p.py) * 0.961 + 0.69;
      p.px = x;
      p.py = y;
    }
    for (let pass = 0; pass < 5; pass++)
      for (const [a, b, len] of links) {
        const u = mesh[a],
          v = mesh[b],
          x = u.x - v.x,
          y = u.y - v.y;
        const w =
          (1 - len / Math.max(0.001, Math.sqrt(x * x + y * y))) *
          (b < cols ? 1 : 0.5);
        u.x -= x * w;
        u.y -= y * w;
        if (b >= cols) {
          v.x += x * w;
          v.y += y * w;
        }
      }
  }
  previous = { wind, step, points: mesh.map((p) => ({ ...p })) };
  return mesh;
}
export function WovenCloth({
  wind = 1,
  base = "#982d38",
  thread = "#ffcf78",
}: {
  wind?: number;
  base?: string;
  thread?: string;
}) {
  const mesh = clothAt(useLocalMs() / 1000, wind);
  const pt = (row: number, col: number) => {
    const p = mesh[row * cols + col];
    return p.x + "," + p.y;
  };
  const line = (c: number) => Array.from({ length: rows }, (_, r) => pt(r, c));
  return (
    <g>
      <polygon
        points={[...line(0), ...line(4).reverse()].join(" ")}
        fill={base}
      />
      {[0, 1, 2, 3].map((c) => (
        <polygon
          key={c}
          points={[...line(c), ...line(c + 1).reverse()].join(" ")}
          fill={c % 2 ? "#220f28" : "#ffb22c"}
          opacity={c % 2 ? 0.19 : 0.08}
        />
      ))}
      {[0, 4].map((c) => (
        <polyline
          key={c}
          points={line(c).join(" ")}
          stroke={thread}
          fill="none"
          strokeWidth="4"
        />
      ))}
      {[2, 5, 8, 11, 14].map((r) => (
        <g key={r}>
          <polygon
            points={[pt(r - 1, 2), pt(r, 3), pt(r + 1, 2), pt(r, 1)].join(" ")}
            fill="none"
            stroke={thread}
            strokeWidth="4"
          />
          <circle
            cx={mesh[r * cols + 2].x}
            cy={mesh[r * cols + 2].y}
            r="4"
            fill={thread}
          />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((c) => (
        <path
          key={c}
          d={"M" + pt(rows - 1, c) + " l" + -9 * wind + " 25"}
          stroke={base}
          strokeWidth="6"
        />
      ))}
    </g>
  );
}

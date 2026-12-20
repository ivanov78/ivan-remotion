import { createElement } from "react";
import { Composition, registerRoot, useCurrentFrame, random } from "remotion";
import { Tokoh } from "../../karakter";
import data from "./assets.json";
type Layer = { tag: string; props: Record<string, unknown>; children: Layer[] };
function paint(n: Layer, key: number): React.ReactElement {
  return createElement(n.tag, { ...n.props, key }, n.children.map(paint));
}
const [source, target, table, room] = data.map((d) =>
  d.root.children.map(paint),
);
function Flame({
  x,
  y,
  amount,
  tilt = 0,
}: {
  x: number;
  y: number;
  amount: number;
  tilt?: number;
}) {
  const f = useCurrentFrame();
  const wind = 3 * Math.sin(f * 0.21) + 2 * Math.sin(f * 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${amount})`}>
      <circle cy="-48" r={264 + wind} fill="url(#warm)" />
      <g transform={`rotate(${wind + tilt}) scale(1 ${1 + tilt * 0.01})`}>
        <path fill="#ffa92a" d="M0 1C-50 -20 7 -73 1 -111C15 -78 49 -22 0 1" />
        <path fill="#fff4bb" d="M0 0Q-34 -16 4 -86Q34 -18 0 0" />
        <path fill="white" d="M0 0Q-15 -16 0 -53Q19 -14 0 0" />
      </g>
    </g>
  );
}
function Shot() {
  const f = useCurrentFrame();
  const ramp = (a: number, b: number) => {
    const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const approach = ramp(39, 140),
    fire = ramp(140, 154),
    settle = ramp(143, 228);
  const x = 211 + 227 * approach;
  const z = 1 + 0.28 * ramp(0, 237);
  const keyLight = 0.36 + 0.13 * approach + 0.51 * fire;
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ background: "#100c14" }}
    >
      <defs>
        <radialGradient id="warm">
          <stop stopColor="#fff7be" stopOpacity=".89" />
          <stop offset=".27" stopColor="#ffb345" stopOpacity=".4" />
          <stop offset="1" stopColor="#e66722" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="edge">
          <stop offset=".43" stopColor="#130c21" stopOpacity="0" />
          <stop offset="1" stopColor="#070516" stopOpacity=".83" />
        </radialGradient>
      </defs>
      {room}
      <g transform={`translate(${-60 * ramp(0, 239)} 0)`}>
        {Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            cx={random(i) * 1220}
            cy={80 + random(i + 20) * 1530 - f * 0.12}
            r={6 + random(i + 40) * 37}
            fill="url(#warm)"
            opacity=".38"
          />
        ))}
      </g>
      <g
        transform={`translate(${540 - 48 * settle} ${960 + 114 * settle}) scale(${z}) translate(-540 -960)`}
      >
        <ellipse
          cx="736"
          cy="600"
          rx="633"
          ry="708"
          fill="url(#warm)"
          opacity={keyLight * 0.72}
        />
        <g
          opacity={keyLight}
          transform={`translate(730 ${651 - 15 * settle}) rotate(${-5 + 5 * settle}) scale(2.46) translate(0 584)`}
        >
          <Tokoh
            id="rosa"
            busana="tenun"
            emosi="tenang"
            sudut="serong-kiri"
            tatapan={0.95 - 0.64 * settle}
            faseMs={450}
          />
        </g>
        <ellipse
          cx="568"
          cy="764"
          rx="275"
          ry="392"
          fill="url(#warm)"
          opacity={0.07 + 0.24 * fire}
          style={{ mixBlendMode: "screen" }}
        />
        <g transform="translate(0 346)">{table}</g>
        <g transform="translate(0 343)">
          <ellipse
            cx="508"
            cy="1140"
            rx="460"
            ry="75"
            fill="url(#warm)"
            opacity={0.45 + 0.4 * fire}
          />
          <g transform="translate(-100 0)">{target}</g>
          <g
            transform={`translate(${x - 540} 1146) scale(1 .85) translate(0 -1146)`}
          >
            {source}
          </g>
          <Flame
            x={x}
            y={852}
            amount={1}
            tilt={78 * (approach - ramp(143, 162))}
          />
          <Flame x={620} y={830} amount={fire} />
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#edge)" />
    </svg>
  );
}
registerRoot(() => (
  <Composition
    id="Rosa"
    component={Shot}
    fps={30}
    durationInFrames={240}
    width={1080}
    height={1920}
  />
));

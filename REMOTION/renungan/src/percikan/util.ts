export const FPS = 30;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** progres 0..1 dari ms antara a dan b */
export const seg = (ms: number, a: number, b: number) => clamp((ms - a) / (b - a));
export const E = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  in: (t: number) => t * t * t,
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  sine: (t: number) => 0.5 - Math.cos(Math.PI * t) / 2,
};
/** pegas teredam: 0 → 1 dengan lonjakan, t dalam ms sejak pemicu */
export const bounce = (sinceMs: number, k = 7, w = 16) => {
  if (sinceMs <= 0) return 0;
  const t = sinceMs / 1000;
  return 1 - Math.exp(-k * t) * Math.cos(w * t);
};
/** keyframe bernilai skalar, easing antar kunci */
export const kf = (ms: number, keys: [number, number][], ease: (t: number) => number = E.io) => {
  if (ms <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (ms <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, ease(clamp((ms - t0) / (t1 - t0))));
    }
  }
  return keys[keys.length - 1][1];
};
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(",")})`;
};
export const PAL = {
  paper: "#F6EEDC", paper2: "#EBDFC4", ink: "#2A2118", inkSoft: "#5A4A3A",
  mud: "#86764F", mudDark: "#5F5237", mudLight: "#A8966A",
  water: "#79C6D6", waterDeep: "#2F8CA3", gold: "#F2B843", goldSoft: "#FBE3A1",
  coral: "#E8704F", rose: "#E98A9B", brown: "#7B4F2E", brownDark: "#5A361B",
  navy: "#1B2236", night: "#12202B", skin: "#F1C79E", skinShade: "#E2AE82",
};

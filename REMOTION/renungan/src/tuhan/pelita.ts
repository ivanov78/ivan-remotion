import { FACES, Face, Pose, mixFace, mixPose, walkPose } from "../stickman/Stickman";
import { E, kf, seg } from "../percikan/util";
import { GROUND, PHONE_GROUND, SOSOK_S, SOSOK_X } from "./data";

export const PS = 1.25;
const SIDE: Pose = { mode: "side", armL: [8, 6], armR: [8, 6], legL: [3, 0], legR: [-3, 0], lean: 2 };
const pegang: Pose = { ...SIDE, armR: [72, 78], lean: 7, tilt: 10 };
const tegakHP: Pose = { ...SIDE, armR: [46, 62], lean: 3, tilt: 1 };
const tegak: Pose = { ...SIDE, armR: [10, 8], lean: 3, tilt: 0 };
const jongkok: Pose = { ...SIDE, armR: [30, 60], legL: [0, 78], legR: [0, 78], lean: 14, tilt: 8, drop: 72 };
const tanya: Pose = { ...SIDE, armR: [30, 26], lean: 9, tilt: -2 };
const kick = (ms: number, t: number, d = 180) => (ms > t ? Math.exp(-(ms - t) / d) : 0);

/* ---------- Pelita ---------- */
const FK: [number, string][] = [[0, "layar"], [4650, "kaget"], [5300, "layar"], [8780, "bingung"], [10300, "layar"], [12000, "ragu"], [16150, "ragu"], [19000, "layar"], [24360, "bingung"], [25300, "ragu"], [31230, "ragu"], [36000, "ragu"], [42840, "takut"], [47100, "kaget"], [48540, "bingung"], [52430, "ragu"], [54000, "bingung"], [55400, "netral"], [58200, "berani"], [63000, "netral"], [65980, "berani"], [68400, "netral"], [70060, "ragu"], [71650, "lega"], [73500, "syukur"]];
const FC: Record<string, Face> = { ...FACES, layar: { ...FACES.netral, smile: 0.05, open: 0.85, pup: 0.9, blush: 0.12, browY: -48 } };
const faceAt = (ms: number): Face => {
  let i = 0;
  while (i < FK.length - 1 && ms >= FK[i + 1][0]) i++;
  const cur = FK[i], prev = FK[Math.max(0, i - 1)];
  const f = mixFace(FC[prev[1]], FC[cur[1]], E.out(seg(ms, cur[0], cur[0] + 320)));
  // arah tatap: ke layar (bawah) sampai 55 detik, sesudahnya ke depan, saat menatap orang naik sedikit
  const look = kf(ms, [[0, 9], [24300, 9], [24400, -7], [25200, -7], [25500, 9], [54000, 9], [55200, 2], [65400, 2], [70000, -2]]);
  const mid = (ms > 47100 && ms < 48500) ? -10 : 0;
  return { ...f, lx: f.lx + 10 + mid * 0.4, ly: f.ly + look };
};

export const pelitaAt = (ms: number) => {
  const x = kf(ms, [[0, 380], [65980, 380], [68400, 735], [90000, 735]], E.sine);
  const y = GROUND - 186 * PS;
  const mp = (a: Pose, b: Pose, t0: number, t1: number) => mixPose(a, b, E.io(seg(ms, t0, t1)));
  let pose: Pose;
  if (ms < 55130) pose = pegang;
  else if (ms < 57000) pose = mp(pegang, tegakHP, 55130, 57000);
  else if (ms < 62900) pose = tegakHP;
  else if (ms < 63900) pose = mp(tegakHP, jongkok, 62900, 63800);
  else if (ms < 65300) pose = mp(jongkok, tegak, 63900, 65300);
  else if (ms < 65980) pose = tegak;
  else if (ms < 68400) pose = walkPose(ms, 1.0);
  else if (ms < 69300) pose = mp({ ...walkPose(68400, 1.0), mode: "side", legL: [3, 0], legR: [-3, 0], armL: [8, 6], armR: [20, 16], lean: 5, bob: 0 }, tanya, 68400, 69300);
  else if (ms < 72000) pose = mp(tanya, { ...tanya, lean: 12, armR: [36, 30] }, 69300, 71600);
  else pose = mp({ ...tanya, lean: 12, armR: [36, 30] }, { ...SIDE, armR: [28, 24], lean: 4, tilt: -3 }, 72000, 74500);
  // gestur tambahan
  const nod = ms > 19300 && ms < 21200 ? Math.sin(((ms - 19300) / 950) * Math.PI * 2) * 8 : 0;
  const glance = E.out(seg(ms, 24300, 24700)) * (1 - E.io(seg(ms, 25000, 25600)));
  const wait = Math.max(E.io(seg(ms, 35900, 36300)) * (1 - E.io(seg(ms, 37000, 37500))), E.io(seg(ms, 42700, 43000)) * (1 - E.io(seg(ms, 43800, 44300))));
  const pocket = E.out(seg(ms, 47100, 47250)) * (1 - E.io(seg(ms, 48300, 48800)));
  const jolt = kick(ms, 4650) + kick(ms, 4790, 150) * 0.7 + kick(ms, 4930, 150) * 0.6 + kick(ms, 47100, 220) * 1.3 + kick(ms, 10250, 120) * 0.3 + kick(ms, 12000, 120) * 0.3;
  pose = {
    ...pose,
    tilt: (pose.tilt ?? 0) + nod - glance * 16 - pocket * 12,
    lean: (pose.lean ?? 0) - pocket * 7 - jolt * 4,
    bob: (pose.bob ?? 0) + jolt * 9,
    squash: (pose.squash ?? 1) - jolt * 0.04,
  };
  if (wait > 0.01) pose = { ...pose, armL: [8 + 112 * wait, 14 * wait + 6] };
  const face = faceAt(ms);
  return { x, y, pose, face };
};

/* ---------- Sosok (orang lain) ---------- */
export const SEDIH: Face = { ...mixFace(FACES.netral, FACES.takut, 0.3), smile: -0.75, browA: -9, sweat: 0, flame: 0.8, mOpen: 0, pup: 0.7 };
export const sosokPose = (ms: number): Pose => {
  const droop = kf(ms, [[0, 14], [16000, 14], [17000, 19], [30000, 19], [37000, 22], [43000, 25], [53400, 24], [54500, 17], [65000, 17], [70200, 15], [72200, 0], [90000, -2]]);
  const lean = kf(ms, [[0, 3], [70000, 3], [72500, -3]]);
  return { ...SIDE, armR: [8, 6], armL: [8, 6], lean, tilt: droop };
};
export const sosokFace = (ms: number): Face => {
  const f = mixFace(SEDIH, FACES.lega, E.io(seg(ms, 71200, 72400)));
  return mixFace(f, FACES.syukur, E.io(seg(ms, 73500, 74600)));
};
export const sosokPos = () => ({ x: SOSOK_X, y: GROUND - 186 * SOSOK_S });

/* ---------- ponsel ---------- */
const rd = (d: number) => (d * Math.PI) / 180;
export const handWorld = (ms: number): [number, number] => {
  const p = pelitaAt(ms);
  const a = p.pose.armR;
  const hx = Math.sin(rd(a[0])) * 84 + Math.sin(rd(a[0] + a[1])) * 80;
  const hy = -136 + Math.cos(rd(a[0])) * 84 + Math.cos(rd(a[0] + a[1])) * 80;
  return [p.x + hx * PS, p.y + (hy + (p.pose.drop ?? 0)) * PS];
};
export const phoneAt = (ms: number) => {
  const [hx, hy] = handWorld(Math.min(ms, 63500));
  const held = { x: hx + 14, y: hy - 34, rot: -14, flat: 0 };
  const g = { x: PHONE_GROUND[0], y: PHONE_GROUND[1], rot: 0, flat: 1 };
  const t = seg(ms, 63500, 63900);
  const drop = E.in(t);
  const bounce = t >= 1 ? -Math.exp(-(ms - 63900) / 90) * Math.abs(Math.sin((ms - 63900) / 70)) * 26 : 0;
  if (ms <= 63500) return held;
  return { x: held.x + (g.x - held.x) * E.io(t), y: held.y + (g.y - held.y) * drop + bounce, rot: held.rot * (1 - t), flat: t };
};

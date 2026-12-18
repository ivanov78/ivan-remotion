import { FACES, Face, FaceName, Pose, mixFace, mixPose, walkPose } from "../stickman/Stickman";
import { E, clamp, kf, seg } from "../percikan/util";

export const PS = 1.25; // skala Pelita di dunia
export const GROUND = 1500;

/* semua pose Pelita bermode samping (menghadap kanan, ke arah lilin) */
const berdiri: Pose = { mode: "side", armL: [8, 6], armR: [8, 6], legL: [3, 0], legR: [-3, 0], lean: 2 };
const berdoa: Pose = { mode: "side", armL: [45, 95], armR: [45, 95], legL: [0, 90], legR: [0, 90], lean: 10, tilt: 8, drop: 94 };
const ragu: Pose = { mode: "side", armL: [8, 6], armR: [50, 100], legL: [3, 0], legR: [-3, 0], lean: 3, tilt: 6 };
const ambil: Pose = { mode: "side", armL: [8, 6], armR: [150, 15], legL: [3, 0], legR: [-3, 0], lean: -2, tilt: -6 };
const bawa: Pose = { mode: "side", armL: [8, 6], armR: [70, 80], legL: [3, 0], legR: [-3, 0], lean: 3, holdFlame: true, flameK: 1 };
const sodor: Pose = { mode: "side", armL: [8, 6], armR: [105, 20], legL: [3, 0], legR: [-3, 0], lean: 6, holdFlame: true, flameK: 1 };

const FKEYS: [number, FaceName][] = [
  [19640, "bingung"], [22400, "ragu"], [24500, "netral"], [26500, "lega"], [28000, "ragu"], [30170, "takut"], [31200, "lega"], [34300, "ragu"], [35340, "takut"], [36700, "lega"], [40400, "ragu"], [43540, "takut"],
  [44400, "takut"], [51940, "kaget"], [53160, "kaget"], [54000, "lega"], [66900, "ragu"], [70300, "bingung"], [72620, "netral"], [73940, "berani"], [75800, "lega"], [79800, "berani"], [80500, "syukur"],
];
const faceAt = (ms: number): Face => {
  let i = 0;
  while (i < FKEYS.length - 1 && ms >= FKEYS[i + 1][0]) i++;
  const cur = FKEYS[i], prev = FKEYS[Math.max(0, i - 1)];
  const f = mixFace(FACES[prev[1]], FACES[cur[1]], E.out(seg(ms, cur[0], cur[0] + 380)));
  return { ...f, lx: f.lx + 10 };
};

export type PelitaState = { vis: boolean; x: number; y: number; pose: Pose; face: Face };
const lin = (t: number) => t;
export const pelitaAt = (ms: number): PelitaState => {
  const x = kf(ms, [[19640, -230], [22400, 290], [66900, 290], [71400, 1330], [78200, 1330], [79800, 1612], [82700, 1612]], E.sine);
  const fwd = kf(ms, [[66900, 0], [68200, 55], [82700, 55]], lin);
  const y = GROUND + fwd - 186 * PS;
  const vis = ms >= 19640;
  let pose: Pose;
  const mp = (a: Pose, b: Pose, t0: number, t1: number) => mixPose(a, b, E.io(seg(ms, t0, t1)));
  if (ms < 22400) pose = walkPose(ms, 1.5);
  else if (ms < 24500) pose = mp(walkPose(ms, 1.5), berdoa, 22400, 24400);
  else if (ms < 53160) pose = berdoa;
  else if (ms < 55200) pose = mp(berdoa, berdiri, 53160, 55200);
  else if (ms < 66900) pose = berdiri;
  else if (ms < 71400) pose = walkPose(ms, 1.6);
  else if (ms < 72620) pose = mp(walkPose(ms, 1.6), ragu, 71400, 71900);
  else if (ms < 73940) pose = mp(ragu, berdiri, 72620, 73300);
  else if (ms < 75000) pose = mp(berdiri, ambil, 73940, 74900);
  else if (ms < 75900) pose = { ...ambil, holdFlame: ms > 75800, flameK: E.out(seg(ms, 75800, 76100)) };
  else if (ms < 76500) pose = mp({ ...ambil, holdFlame: true, flameK: 1 }, bawa, 75900, 76500);
  else if (ms < 78200) pose = bawa;
  else if (ms < 79800) { const w = walkPose(ms, 1.1); pose = mp(bawa, { ...w, armR: bawa.armR, armL: [10, 8], holdFlame: true, flameK: 1, lean: 4 }, 78200, 78500); }
  else if (ms < 80500) { const w = walkPose(ms, 1.1); pose = mp({ ...w, armR: bawa.armR, armL: [10, 8], holdFlame: true, flameK: 1, lean: 4 }, sodor, 79800, 80300); }
  else if (ms < 80900) pose = { ...sodor, flameK: 1 - E.out(seg(ms, 80500, 80900)) };
  else pose = mp({ ...sodor, flameK: 0 }, { ...berdiri, holdFlame: false }, 80900, 81800);
  if (ms >= 80500 && ms < 80900) pose = { ...pose, holdFlame: true };
  if (ms >= 80900) pose = { ...pose, holdFlame: false };
  return { vis, x, y, pose, face: faceAt(ms) };
};

/* posisi dunia tangan depan (pendekatan FK mode samping) */
export const handWorld = (ms: number): [number, number] => {
  const p = pelitaAt(ms);
  const a = p.pose.armR, r = (d: number) => (d * Math.PI) / 180;
  const hx = Math.sin(r(a[0])) * 84 + Math.sin(r(a[0] + a[1])) * 80;
  const hy = -136 + Math.cos(r(a[0])) * 84 + Math.cos(r(a[0] + a[1])) * 80;
  return [p.x + hx * PS, p.y + (hy + (p.pose.drop ?? 0)) * PS];
};
void clamp;

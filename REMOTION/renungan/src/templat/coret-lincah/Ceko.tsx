// Ceko: stickman orisinal untuk templat "Coret Lincah". Kepala bulat besar, garis tinta,
// syal berwarna, jambul tiga helai, sarung tangan bulat. Seluruh gerak dari kode.
import { useId } from "react";

export type Pose = "idle" | "jalan" | "lari" | "gembira" | "tunjuk" | "sedih" | "kaget" | "pikir" | "lompat";
export type Emosi = "netral" | "senang" | "sedih" | "kaget" | "marah" | "bingung" | "lega";

type J = { lean: number; head: number; aL: [number, number]; aR: [number, number]; lL: [number, number]; lR: [number, number]; dy: number };

const S = Math.sin;

const walk = (f: number, speed: number, amp: number, lean: number, bend: number): J => {
  const p = f / speed;
  const leg = (ph: number): [number, number] => {
    const th = amp * S(ph);
    return [th, th - bend * Math.max(0, Math.cos(ph))];
  };
  const arm = (ph: number): [number, number] => [-amp * 0.85 * S(ph), -amp * 0.85 * S(ph) - 22];
  return { lean, head: S(p * 2) * 2, aL: arm(p), aR: arm(p + Math.PI), lL: leg(p), lR: leg(p + Math.PI), dy: -Math.abs(S(p)) * (amp * 0.35) };
};

export const poseAt = (pose: Pose, f: number): J => {
  switch (pose) {
    case "jalan":
      return walk(f, 4.2, 30, 7, 30);
    case "lari":
      return walk(f, 2.6, 50, 22, 55);
    case "gembira":
      return {
        lean: S(f / 6) * 4,
        head: S(f / 5) * 8,
        aL: [118 + 12 * S(f / 3.5), 134 + 18 * S(f / 3.5)],
        aR: [-118 - 12 * S(f / 3.5 + 1), -134 - 18 * S(f / 3.5 + 1)],
        lL: [-10, -10],
        lR: [10, 10],
        dy: -Math.abs(S(f / 6)) * 22,
      };
    case "tunjuk":
      return { lean: 5 + S(f / 16) * 2, head: 4, aL: [14, 8], aR: [104 + S(f / 7) * 5, 104 + S(f / 7) * 5], lL: [-6, -6], lR: [8, 8], dy: -Math.abs(S(f / 14)) * 4 };
    case "sedih":
      return { lean: 16 + S(f / 30) * 1.5, head: 24, aL: [8, 4], aR: [-6, -2], lL: [-4, -4], lR: [4, 4], dy: S(f / 26) * 2 };
    case "kaget": {
      const jump = f < 9 ? -S((f / 9) * Math.PI) * 46 : 0;
      const tr = (f > 9 ? 2 : 0) * S(f * 2.7);
      return { lean: -8 + tr, head: -6, aL: [64, 78], aR: [-64, -78], lL: [-18, -18], lR: [18, 18], dy: jump };
    }
    case "pikir":
      return { lean: 3, head: 9 + S(f / 20) * 2, aL: [10, 6], aR: [38, 168], lL: [-5, -5], lR: [5, 5], dy: S(f / 24) * 2 };
    case "lompat": {
      const fr = (f % 36) / 36;
      const air = S(Math.PI * fr);
      return { lean: 0, head: 0, aL: [118, 132], aR: [-118, -132], lL: [-40 * air, 70 * air], lR: [40 * air, -70 * air], dy: -air * 150 };
    }
    default:
      return { lean: S(f / 18) * 2, head: S(f / 22) * 3, aL: [10 + 4 * S(f / 18), 6], aR: [-10 - 4 * S(f / 18 + 1), -6], lL: [-4, -4], lR: [4, 4], dy: -Math.abs(S(f / 9)) * 5 };
  }
};

const P = (ox: number, oy: number, ang: number, len: number): [number, number] => [ox + Math.sin((ang * Math.PI) / 180) * len, oy + Math.cos((ang * Math.PI) / 180) * len];

const INK = "#17141f";
const W = 17;

const Face = ({ emosi, f, look }: { emosi: Emosi; f: number; look: number }) => {
  const blink = f % 96 > 92 ? 0.12 : 1;
  const eyeOpen = emosi === "kaget" ? 1.35 : emosi === "sedih" ? 0.8 : emosi === "marah" ? 0.7 : 1;
  const brow = (s: number): string => {
    switch (emosi) {
      case "senang":
      case "lega":
        return `M${s * 52} -48 Q${s * 33} -66 ${s * 14} -50`;
      case "sedih":
        return `M${s * 52} -36 L${s * 14} -54`;
      case "marah":
        return `M${s * 52} -58 L${s * 14} -38`;
      case "kaget":
        return `M${s * 52} -62 Q${s * 33} -78 ${s * 14} -62`;
      case "bingung":
        return s < 0 ? `M-52 -44 L-14 -58` : `M52 -62 L14 -46`;
      default:
        return `M${s * 52} -50 L${s * 14} -52`;
    }
  };
  const mouth = (): React.ReactNode => {
    switch (emosi) {
      case "senang":
        return <path d="M-34 30 Q0 82 34 30 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
      case "lega":
        return <path d="M-26 40 Q0 62 26 40" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />;
      case "sedih":
        return <path d="M-24 60 Q0 36 24 60" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />;
      case "kaget":
        return <ellipse cx={0} cy={50} rx={15} ry={22} fill="#7a1e2e" stroke={INK} strokeWidth={8} />;
      case "marah":
        return <path d="M-28 54 L28 46" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />;
      case "bingung":
        return <path d="M-28 50 Q-12 38 2 50 T30 46" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />;
      default:
        return <path d="M-20 48 L20 48" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 32} cy={-8} rx={22} ry={26 * eyeOpen * blink} fill="#fff" stroke={INK} strokeWidth={7} />
          <circle cx={s * 32 + look * 7} cy={-6} r={10 * (emosi === "kaget" ? 0.7 : 1)} fill={INK} />
          <path d={brow(s)} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        </g>
      ))}
      {mouth()}
      {(emosi === "senang" || emosi === "lega") && (
        <>
          <ellipse cx={-62} cy={28} rx={13} ry={8} fill="#ff8fa3" opacity={0.7} />
          <ellipse cx={62} cy={28} rx={13} ry={8} fill="#ff8fa3" opacity={0.7} />
        </>
      )}
    </g>
  );
};

export const Ceko = ({
  x,
  y,
  skala = 1.5,
  balik = false,
  pose = "idle",
  emosi = "netral",
  frame,
  aksen = "#ff7b00",
  sepatu = "#ffd23f",
  tanpaBayangan = false,
  loncat = 0,
}: {
  x: number;
  y: number;
  skala?: number;
  balik?: boolean;
  pose?: Pose;
  emosi?: Emosi;
  frame: number;
  aksen?: string;
  sepatu?: string;
  tanpaBayangan?: boolean;
  loncat?: number;
}) => {
  const uid = useId().replace(/:/g, "");
  const j0 = poseAt(pose, frame);
  const j = { ...j0, dy: j0.dy - loncat };
  const T = 165;
  const lean = j.lean;
  const hipX = 0;
  const hipY = 0;
  const neck: [number, number] = [hipX + Math.sin((lean * Math.PI) / 180) * T, hipY - Math.cos((lean * Math.PI) / 180) * T];
  const shoulder: [number, number] = [hipX + Math.sin((lean * Math.PI) / 180) * (T - 22), hipY - Math.cos((lean * Math.PI) / 180) * (T - 22)];
  const head: [number, number] = [neck[0] + Math.sin(((lean + j.head) * Math.PI) / 180) * 104, neck[1] - Math.cos(((lean + j.head) * Math.PI) / 180) * 104];
  const limb = (o: [number, number], a: [number, number], l1: number, l2: number) => {
    const k = P(o[0], o[1], a[0], l1);
    const e = P(k[0], k[1], a[1], l2);
    return { k, e };
  };
  const aL = limb(shoulder, j.aL, 82, 80);
  const aR = limb(shoulder, j.aR, 82, 80);
  const lL = limb([-12, 0], j.lL, 76, 76);
  const lR = limb([12, 0], j.lR, 76, 76);
  const seg = (o: [number, number], k: [number, number], e: [number, number]) => `M${o[0]} ${o[1]} L${k[0]} ${k[1]} L${e[0]} ${e[1]}`;
  const sq = 1 + -j.dy * 0.0016;
  const wob = Math.floor(frame / 3) % 5;
  const tail = S(frame / 4) * 14;
  const filtId = "boil" + uid;
  const hand = (e: [number, number]) => <circle cx={e[0]} cy={e[1]} r={17} fill="#fff" stroke={INK} strokeWidth={9} />;
  const foot = (e: [number, number], dir: number) => <ellipse cx={e[0] + dir * 14} cy={e[1] + 6} rx={30} ry={15} fill={sepatu} stroke={INK} strokeWidth={9} />;
  const look = Math.max(-1, Math.min(1, S(frame / 40) * 1.2));
  return (
    <g transform={`translate(${x} ${y}) scale(${balik ? -skala : skala} ${skala})`}>
      <defs>
        <filter id={filtId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={wob} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={5} />
        </filter>
      </defs>
      {!tanpaBayangan && <ellipse cx={0} cy={6} rx={78 - j.dy * 0.2} ry={13} fill="#000" opacity={0.22} />}
      <g transform={`translate(0 ${j.dy}) scale(${1 / sq} ${sq})`} filter={`url(#${filtId})`} strokeLinecap="round" strokeLinejoin="round">
        <path d={seg(shoulder, aL.k, aL.e)} fill="none" stroke={INK} strokeWidth={W} />
        {hand(aL.e)}
        <path d={seg([-12, 0], lL.k, lL.e)} fill="none" stroke={INK} strokeWidth={W} />
        {foot(lL.e, 1)}
        <path d={`M${hipX} ${hipY} L${neck[0]} ${neck[1]}`} fill="none" stroke={INK} strokeWidth={W + 2} />
        <path d={seg([12, 0], lR.k, lR.e)} fill="none" stroke={INK} strokeWidth={W} />
        {foot(lR.e, 1)}
        <path d={`M${neck[0] - 26} ${neck[1] + 4} Q${neck[0]} ${neck[1] + 34} ${neck[0] + 26} ${neck[1] + 4} L${neck[0] + 44 + tail} ${neck[1] + 46} L${neck[0] + 6} ${neck[1] + 30} L${neck[0] - 4} ${neck[1] + 52 + tail * 0.4} Z`} fill={aksen} stroke={INK} strokeWidth={7} />
        <g transform={`translate(${head[0]} ${head[1]}) rotate(${lean + j.head})`}>
          <path d="M-18 -92 Q-30 -142 -6 -150 M4 -94 Q10 -154 34 -146 M24 -86 Q54 -128 74 -104" fill="none" stroke={INK} strokeWidth={11} />
          <circle r={98} fill="#fff8ec" stroke={INK} strokeWidth={W} />
          <Face emosi={emosi} f={frame} look={look} />
        </g>
        <path d={seg(shoulder, aR.k, aR.e)} fill="none" stroke={INK} strokeWidth={W} />
        {hand(aR.e)}
      </g>
    </g>
  );
};

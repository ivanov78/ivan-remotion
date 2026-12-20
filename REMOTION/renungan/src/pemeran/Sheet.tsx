import React from "react";
import { Figure, MOOD, MoodName, Kind } from "../percikan/figure";
import { display, body } from "../percikan/fonts";
import { PAL } from "../percikan/util";

const CAST: { id: Kind; nama: string; ciri: string; s: number; skin?: string; hem: number }[] = [
  { id: "anak", nama: "ANAK", ciri: "rambut hitam dengan dua kuncir berpita koral, kaus kuning, celana kodok biru", s: 0.38, hem: 470 },
  { id: "lansia", nama: "LANSIA", ciri: "rambut abu-abu bersanggul, kacamata, kerut halus, kardigan ungu, bros emas", s: 0.5, hem: 470 },
  { id: "imam", nama: "IMAM", ciri: "rambut hitam rapi, kemeja hitam dengan kerah putih (tab collar), busana sederhana", s: 0.5, hem: 470 },
];
const MOODS: [MoodName, string][] = [["neutral", "netral"], ["happy", "senang"], ["sad", "sedih"], ["surprised", "kaget"]];

export const Sheet: React.FC = () => (
  <div style={{ width: 1920, height: 1080, background: "linear-gradient(#FBF1DE,#EBDAB9)", position: "relative", fontFamily: body }}>
    <div style={{ position: "absolute", left: 60, top: 36, fontFamily: display, fontWeight: 900, fontSize: 64, color: PAL.ink }}>Lembar rupa • pemeran baru</div>
    <div style={{ position: "absolute", left: 62, top: 118, fontWeight: 700, fontSize: 28, color: PAL.inkSoft }}>Anak, lansia, imam. Rig Figure gaya Percikan. Tinggi relatif mengikuti skala (anak 76% dari dewasa).</div>
    {CAST.map((c, i) => {
      const x0 = 40 + i * 625;
      return (
        <div key={c.id} style={{ position: "absolute", left: x0, top: 175, width: 590, height: 860, borderRadius: 40, background: "rgba(255,255,255,0.55)", boxShadow: "0 12px 30px rgba(80,55,20,.15)" }}>
          <div style={{ position: "absolute", left: 30, top: 18, fontFamily: display, fontWeight: 900, fontSize: 50, color: PAL.ink }}>{c.nama} <span style={{ fontSize: 28, color: PAL.inkSoft, fontFamily: body }}>• ID {c.id}</span></div>
          <svg width={590} height={860} viewBox="0 0 590 860" style={{ position: "absolute", left: 0, top: 0 }}>
            <ellipse cx={295} cy={500} rx={150} ry={16} fill="#000" opacity={0.1} />
            <Figure elbow="out" kind={c.id} x={295} y={c.id === "anak" ? 390 : 330} scale={c.s} face={MOOD.happy} ms={1200} handL={[-70, 372]} handR={[70, 372]} hem={c.hem} />
            {MOODS.map(([m, label], k) => (
              <g key={m}>
                <Figure elbow="out" kind={c.id} x={85 + k * 140} y={660} scale={0.3} face={MOOD[m]} ms={1200 + k * 400} noBody />
                <text x={85 + k * 140} y={745} textAnchor="middle" fontFamily={body} fontWeight={800} fontSize={24} fill={PAL.inkSoft}>{label}</text>
              </g>
            ))}
          </svg>
          <div style={{ position: "absolute", left: 30, right: 30, top: 765, fontWeight: 700, fontSize: 25, lineHeight: 1.3, color: PAL.ink }}>{c.ciri}</div>
        </div>
      );
    })}
  </div>
);

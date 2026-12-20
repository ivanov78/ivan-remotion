import { AbsoluteFill, Sequence } from "remotion";
import { C, dmSans, lora } from "../theme";
import { useLocalMs, progress } from "../motion/time";
import {
  daftar,
  tokoh,
  busana,
  sudut,
  emosi,
  Tokoh,
  Potret,
  type IdTokoh,
} from "./index";
const dark = "#342338",
  paper = "#fbf4e6",
  line = "#ddcdb7";
const cap = {
  fontFamily: dmSans,
  fontWeight: 700,
  letterSpacing: 4,
  color: C.red,
};
export function LembarTokoh() {
  return (
    <AbsoluteFill
      style={{
        background: paper,
        color: dark,
        fontFamily: dmSans,
        padding: "55px 80px",
      }}
    >
      <div style={{ ...cap, fontSize: 24 }}>PUSTAKA RENUNGAN</div>
      <div
        style={{
          fontFamily: lora,
          fontSize: 67,
          fontWeight: 700,
          marginTop: 10,
        }}
      >
        Enam tokoh dalam tiga generasi
      </div>
      <svg viewBox="0 0 1760 865" width="1760" height="865">
        <path d="M0 808H1760" stroke={line} strokeWidth="3" />
        {daftar.map((id, i) => (
          <g key={id} transform={`translate(${146 + 293 * i} 808)`}>
            <ellipse rx="122" ry="14" fill={line} />
            <g transform="scale(.89)">
              <Tokoh id={id} hidup={false} emosi="senyum" />
            </g>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex" }}>
        {daftar.map((id) => (
          <div key={id} style={{ width: "16.666%", textAlign: "center" }}>
            <div style={{ fontFamily: lora, fontWeight: 700, fontSize: 42 }}>
              {tokoh[id].nama}
            </div>
            <div style={{ fontSize: 27, marginTop: 8, color: C.muted }}>
              {tokoh[id].usia} tahun
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
export function LembarSudut() {
  return <Matriks wajah={false} />;
}
export function LembarEmosi() {
  return <Matriks wajah />;
}
function Matriks({ wajah }: { wajah: boolean }) {
  return (
    <AbsoluteFill
      style={{
        background: paper,
        padding: 36,
        fontFamily: dmSans,
        color: dark,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "180px repeat(6,1fr)",
          alignItems: "center",
          textAlign: "center",
          fontSize: 25,
          fontWeight: 700,
        }}
      >
        <div style={cap}>TOKOH</div>
        {sudut.map((s, k) => (
          <div key={s}>{wajah ? emosi[k] : s.replace("-", " ")}</div>
        ))}
      </div>
      {daftar.map((id, i) => (
        <div
          key={id}
          style={{
            display: "grid",
            gridTemplateColumns: "180px repeat(6,1fr)",
            height: 274,
            borderBottom: "2px solid " + line,
            background: i % 2 ? C.cream : paper,
          }}
        >
          <div
            style={{
              alignSelf: "center",
              fontFamily: lora,
              fontSize: 35,
              textAlign: "center",
              fontWeight: 700,
            }}
          >
            {tokoh[id].nama}
          </div>
          {sudut.map((s, k) => (
            <div key={s} style={{ height: 272 }}>
              <Potret
                id={id}
                sudut={wajah ? "depan" : s}
                hidup={false}
                emosi={wajah ? emosi[k] : "senyum"}
              />
            </div>
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
}
function Page({ id, index }: { id: IdTokoh; index: number }) {
  const p = tokoh[id],
    t = useLocalMs(),
    intro = progress(t, 0, 450);
  const wardrobe = busana.filter((b) => b !== p.baju);
  return (
    <AbsoluteFill
      style={{ background: paper, color: dark, fontFamily: dmSans }}
    >
      <div style={{ position: "absolute", left: 120, top: 296 }}>
        <div style={{ ...cap, fontSize: 27 }}>PUSTAKA RENUNGAN</div>
        <div
          style={{
            fontFamily: lora,
            fontSize: 90,
            fontWeight: 700,
            marginTop: 8,
          }}
        >
          {p.nama}
        </div>
        <div style={{ fontSize: 34, color: C.muted }}>{p.usia} tahun</div>
      </div>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute" }}
      >
        <path d="M112 1350V944A428 428 0 0 1 968 944V1350Z" fill={C.oat} />
        <circle cx="540" cy="914" r="326" fill={C.marker} opacity=".58" />
        <ellipse cx="540" cy="1334" rx="193" ry="25" fill="#cdb595" />
        <g transform={`translate(${490 + 50 * intro} 1330) scale(.94)`}>
          <Tokoh id={id} emosi={emosi[index]} tatapan={Math.sin(t / 600)} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 1420,
          left: 60,
          width: 960,
          height: 378,
          display: "flex",
          gap: 30,
        }}
      >
        {wardrobe.map((b, i) => (
          <div
            key={b}
            style={{
              width: 300,
              height: 350,
              borderRadius: "160px 160px 0 0",
              overflow: "hidden",
              background: [C.oat, "#efd7bc", "#ecd3c9"][i],
              transform: `translateY(${(1 - progress(t, 150 + i * 140, 460)) * 38}px)`,
            }}
          >
            <Potret
              id={id}
              busana={b}
              sudut={i === 0 ? "serong-kanan" : i === 1 ? "depan" : "kiri"}
              emosi={i === 0 ? "gembira" : i === 1 ? "senyum" : "tenang"}
              faseMs={i * 460}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
export function KatalogTokoh() {
  return (
    <AbsoluteFill>
      {daftar.map((id, i) => (
        <Sequence key={id} from={i * 90} durationInFrames={90}>
          <Page id={id} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

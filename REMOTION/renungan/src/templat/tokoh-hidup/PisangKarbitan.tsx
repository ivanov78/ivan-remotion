// Tambahan untuk "Pisang Karbitan": gerak SVG (nama berkas episode), hiasan "k-..." dan transisi "k-...".
// Hanya aktif bila nama itu dipakai; episode lain tidak berubah.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const acak = (n: number) => {
  const x = Math.sin(n * 57.3 + 4.7) * 43758.5453;
  return x - Math.floor(x);
};
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const campur = (a: number[], b: number[], q: number) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(",") + ")";
const HIJAU = [110, 155, 58];
const KUNING = [242, 192, 41];
const MENYALA = [255, 226, 60];

// ---------- gerak SVG ----------
// mode: kata kunci dipisah spasi; mulai = detik acuan di dalam adegan.
export const cssPisang = (n: string, k: string, t: number, durT: number, mode = "", mulai = 0.5) => {
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const ada = (m: string) => mode.split(" ").includes(m);
  const u = t - mulai;
  if (n === "keranjang-pisang") {
    [3, 4, 2, 5, 1, 6].forEach((p, i) => {
      const q = ada("kuning") ? 1 : ada("menguning") ? jepit((u - i * 0.42) / 0.3) : ada("luntur") ? 1 - jepit((u - i * 0.22) / 0.5) : 0;
      const nyala = q > 0.5 && (ada("menguning") || ada("kuning"));
      const hentak = ada("menguning") ? Math.max(0, 1 - Math.abs(u - i * 0.42 - 0.3) / 0.25) : 0;
      s("#p" + p, `transform-box:fill-box;transform-origin:50% 100%;transform:scale(${(1 + 0.14 * hentak).toFixed(3)});${nyala ? `filter:drop-shadow(0 0 ${(14 + 8 * Math.sin(t * 7 + i)).toFixed(0)}px #FFE23C);` : ""}`);
      s("#p" + p + " > path:nth-of-type(2)", `fill:${campur(HIJAU, MENYALA, q)} !important;`);
    });
  }
  if (n === "karbit") {
    for (let i = 1; i <= 3; i++) {
      const jatuh = jepit((u - (i - 1) * 0.45) / 0.5);
      s("#bongkah" + i, `${fb}transform:translateY(${(-900 * (1 - jatuh * jatuh)).toFixed(0)}px) rotate(${((1 - jatuh) * (i - 2) * 80).toFixed(0)}deg);opacity:${jatuh > 0 ? 1 : 0};`);
      const asap = (t * 0.45 + i * 0.33) % 1;
      s("#asap" + i, `${fb}transform:translate(${(Math.sin(t * 1.7 + i * 2) * 30).toFixed(0)}px,${(-260 * asap).toFixed(0)}px) scale(${(0.7 + 1.1 * asap).toFixed(2)});opacity:${(u < 0 ? 0 : 0.85 * (1 - asap)).toFixed(2)};`);
      if (ada("asap-saja")) s("#bongkah" + i, "display:none;");
    }
  }
  if (n === "pisang-belah") {
    if (ada("belah")) {
      const q = halus(jepit(u / 0.45));
      s("#utuh", `opacity:${u < 0 ? 1 : 0};`);
      s("#belah-kiri", `${fb}opacity:${u < 0 ? 0 : 1};transform:translate(${(-150 * q).toFixed(0)}px,0) rotate(${(-9 * q).toFixed(1)}deg);`);
      s("#belah-kanan", `${fb}opacity:${u < 0 ? 0 : 1};transform:translate(${(150 * q).toFixed(0)}px,0) rotate(${(9 * q).toFixed(1)}deg);`);
      s("#serpih", `${fb}opacity:${u < 0 ? 0 : (1 - jepit((u - 0.7) / 0.6)).toFixed(2)};transform:translateY(${(260 * jepit(u / 1.2)).toFixed(0)}px) scale(${(1 + q).toFixed(2)});`);
    } else {
      s("#belah-kiri", "display:none;");
      s("#belah-kanan", "display:none;");
      s("#serpih", "display:none;");
      if (ada("hijau")) s("#utuh", "filter:hue-rotate(48deg) saturate(0.9) brightness(0.82);");
    }
  }
  if (n === "motor-uang-jempol") {
    // benda muncul saat katanya diucapkan: daftar detik di mode "saat:a,b,c"
    const saat = (mode.match(/saat:([\d.,]+)/)?.[1] ?? "0,0,0").split(",").map(Number);
    ["motor", "uang", "jempol"].forEach((id, i) => {
      const q = jepit((t - saat[i]) / 0.28);
      const pantul = q < 1 ? 1 + 1.3 * (1 - q) * (1 - q) : 1 + 0.04 * Math.sin((t - saat[i]) * 6);
      s("#" + id, `${fb}opacity:${q > 0 ? 1 : 0};transform:scale(${pantul.toFixed(3)}) rotate(${((1 - q) * (i - 1) * 24).toFixed(1)}deg);filter:drop-shadow(0 0 26px #FFE27A);`);
      s("#kilau" + (i + 1), `${fb}opacity:${q >= 1 ? 1 : 0};transform:scale(${(0.6 + 0.7 * Math.abs(Math.sin(t * 5 + i))).toFixed(2)}) rotate(${(t * 90).toFixed(0)}deg);`);
    });
  }
  if (n === "tandan-kebun") {
    // sisir matang bergiliran, tidak serentak; dua tetap hijau
    [0.0, 1.7, 3.1, 4.6].forEach((tunda, i) => {
      const sisir = [2, 5, 1, 4][i];
      const q = ada("bergilir") ? jepit((u - tunda) / 0.8) : ada("matang") ? (i < 3 ? 1 : 0) : 0;
      const kilau = q > 0 && q < 1 ? `filter:drop-shadow(0 0 22px #FFE27A);` : "";
      s("#s" + sisir, `${fb}transform:scale(${(1 + 0.1 * Math.sin(Math.PI * q)).toFixed(3)});${kilau}`);
      s("#s" + sisir + " > path:nth-of-type(2)", `fill:${campur(HIJAU, KUNING, q)} !important;`);
    });
    for (let i = 1; i <= 3; i++) s("#daun" + i, `transform-box:fill-box;transform-origin:${i === 2 ? "0% 100%" : "20% 80%"};transform:rotate(${(2.6 * Math.sin(t * 1.4 + i * 2)).toFixed(2)}deg);`);
  }
  if (n === "matahari-akar") {
    if (ada("langit")) for (const id of ["tanah", "akar", "air1", "air2", "air3"]) s("#" + id, "display:none;");
    s("#matahari", `${fb}transform:scale(${(1 + 0.06 * Math.sin(t * 2.4)).toFixed(3)});filter:drop-shadow(0 0 40px #FFE27A);`);
    s("#sinar", `${fb}transform:rotate(${(t * 14).toFixed(1)}deg);`);
    const q = jepit((u - 0.2) / 2);
    s("#akar", `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - q)).toFixed(1)};`);
    for (let i = 1; i <= 3; i++) {
      const v = (u * 0.55 + i * 0.33) % 1;
      s("#air" + i, `${fb}transform:translateY(${(-230 * v).toFixed(0)}px) scale(${(1 - 0.45 * v).toFixed(2)});opacity:${(u < 1.5 ? 0 : Math.sin(Math.PI * v)).toFixed(2)};`);
    }
  }
  return r.join("");
};

// ---------- hiasan ----------
export type KataJatuh = { t: string; startMs: number };

export const HiasanPisang = ({ jenis, frame, ms, kata }: { jenis: string; frame: number; ms: number; kata: KataJatuh[] }) => {
  const t = frame / 30;
  const svg = (anak: React.ReactNode) => (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>{anak}</svg>
    </AbsoluteFill>
  );
  if (jenis === "k-karbit") {
    // tiap kata yang diucapkan jatuh sebagai bongkah karbit dari mulut ibu ke keranjang
    return svg(
      kata.map((w, i) => {
        const u = (ms - w.startMs) / 1000 + 0.12;
        if (u < 0 || u > 1.25) return null;
        const q = jepit(u / 0.75);
        const x0 = 700 - (i % 3) * 150;
        const x = x0 + (540 + (acak(i) - 0.5) * 200 - x0) * q;
        const y = 420 + (i % 2) * 70 - 120 * Math.sin(q * Math.PI) + 700 * q * q;
        const lebar = Math.max(150, w.t.length * 34 + 50);
        const s = 1.25 - 0.45 * q;
        const debu = jepit((u - 0.75) / 0.5);
        return (
          <g key={i}>
            {debu > 0 ? [0, 1, 2].map((j) => <circle key={j} cx={x + (j - 1) * 70} cy={y - debu * 130} r={30 + debu * 60} fill="#EDE8DA" opacity={0.75 * (1 - debu)} />) : null}
            <g transform={`translate(${x} ${y}) rotate(${(acak(i + 7) - 0.5) * 30 * q}) scale(${s})`} opacity={1 - debu}>
              <path d={`M ${-lebar / 2} -18 L ${-lebar / 3} -52 L ${lebar / 5} -60 L ${lebar / 2} -26 L ${lebar / 2 - 18} 34 L ${lebar / 8} 56 L ${-lebar / 2 + 20} 40 Z`} fill="#E9E5D8" stroke="#2B1D18" strokeWidth="6" strokeLinejoin="round" />
              <path d={`M ${-lebar / 3} -52 L ${-lebar / 8} -8 L ${lebar / 2 - 18} 34`} fill="none" stroke="#9AA0A6" strokeWidth="5" />
              <text textAnchor="middle" y="18" fontFamily="LoraLocal, serif" fontWeight="800" fontSize="54" fill="#2B1D18">{w.t.replace(/[^A-Za-z-]/g, "")}</text>
            </g>
          </g>
        );
      }),
    );
  }
  if (jenis === "k-asap")
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 16 }, (_, i) => {
          const q = (t * 0.16 + acak(i)) % 1;
          return <div key={i} style={{ position: "absolute", left: acak(i + 3) * W - 170 + Math.sin(t + i) * 40, top: 1500 - q * 1250, width: 340, height: 340, borderRadius: "50%", background: "#F1EEE2", filter: "blur(46px)", opacity: 0.5 * Math.sin(Math.PI * q) }} />;
        })}
      </AbsoluteFill>
    );
  if (jenis === "k-kilat") {
    const kilat = Math.max(0, ...[0.9, 2.3, 3.9].map((s) => (t >= s ? 1 - (t - s) / 0.22 : 0)));
    return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFFDF0", opacity: 0.85 * Math.max(0, kilat) }} />;
  }
  if (jenis === "k-silau")
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 540 - 1300, top: 760 - 1300, width: 2600, height: 2600, background: "repeating-conic-gradient(rgba(255,240,150,0.22) 0deg 7deg, rgba(255,240,150,0) 7deg 18deg)", transform: `rotate(${t * 26}deg)` }} />
      </AbsoluteFill>
    );
  if (jenis === "k-daun")
    return svg(
      Array.from({ length: 12 }, (_, i) => {
        const q = (t * (0.11 + acak(i) * 0.07) + acak(i + 2)) % 1;
        const x = acak(i + 5) * W + Math.sin(t * 1.3 + i) * 60;
        return <path key={i} d="M0 -34 C 26 -18 26 18 0 34 C -26 18 -26 -18 0 -34 Z" fill={i % 3 ? "#6E9B3A" : "#3F6B2F"} transform={`translate(${x} ${q * 1800 - 80}) rotate(${t * 70 + i * 40})`} opacity={0.85 * Math.sin(Math.PI * q)} />;
      }),
    );
  if (jenis === "k-kuning")
    return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle at 50% 45%, rgba(255,226,60,0.04), rgba(255,200,20,0.42))", opacity: 0.6 + 0.4 * Math.sin(t * 3) }} />;
  return null;
};

// ---------- transisi ----------
const DUR: Record<string, [number, number]> = { "k-asap": [10, 16], "k-kulit": [9, 14], "k-belah": [8, 14], "k-daun": [10, 16], "k-silau": [7, 14], "k-teduh": [10, 20], "k-tanah": [9, 14], "k-pudar": [10, 16] };

export const PeralihanPisang = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = DUR[jenis] ?? [8, 12];
  if (lf < -T || lf > B) return null;
  const tutup = lf <= 0;
  const p = halus(jepit(tutup ? (lf + T) / T : lf / B));
  const c = tutup ? p : 1 - p; // tingkat tertutup
  const u = (lf + T) / (T + B);
  const full = (anak: React.ReactNode) => (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>{anak}</svg>
    </AbsoluteFill>
  );
  const warna = (bg: string, o: number) => <AbsoluteFill style={{ pointerEvents: "none", background: bg, opacity: o }} />;
  if (jenis === "k-asap")
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 30 }, (_, i) => {
          const r = 250 + acak(i) * 330;
          return <div key={i} style={{ position: "absolute", left: (i % 5) * 260 - r / 2 + 20, top: Math.floor(i / 5) * 360 - r / 2 + 60 + (1 - u) * 260, width: r, height: r, borderRadius: "50%", background: i % 3 ? "#EFEBDD" : "#CFCBC0", filter: "blur(28px)", opacity: Math.min(1, c * 1.3), transform: `scale(${0.5 + c * 0.8})` }} />;
        })}
      </AbsoluteFill>
    );
  if (jenis === "k-kulit") {
    // tiga lembar kulit pisang membungkus layar lalu terkelupas ke bawah
    return full(
      [0, 1, 2].map((i) => {
        const x = i * 360;
        const y = tutup ? -2200 * (1 - jepit(p * 1.4 - i * 0.18)) : 2200 * jepit(p * 1.4 - i * 0.18);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${tutup ? 0 : p * (i - 1) * 9} 180 960)`}>
            <path d="M-20 -200 L 380 -200 L 380 1900 Q 180 2180 -20 1900 Z" fill={["#F2C029", "#FFD94A", "#E8B11C"][i]} stroke="#8A5A36" strokeWidth="10" />
            <path d="M180 -200 Q 150 900 180 2030" fill="none" stroke="#FFF3B0" strokeWidth="18" opacity=".7" />
          </g>
        );
      }),
    );
  }
  if (jenis === "k-belah")
    return full(
      <>
        <rect x={-560 * (1 - c) - 10} y="-10" width="560" height={H + 20} fill="#F6E7A8" stroke="#8A5A36" strokeWidth="12" />
        <rect x={530 + 560 * (1 - c)} y="-10" width="570" height={H + 20} fill="#F6E7A8" stroke="#8A5A36" strokeWidth="12" />
        {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx={540 + (i % 2 ? 1 : -1) * (80 + 560 * (1 - c))} cy={100 + i * 105} rx="34" ry="16" fill="#D9C06A" opacity={c} />)}
      </>,
    );
  if (jenis === "k-daun")
    return full(
      Array.from({ length: 10 }, (_, i) => {
        const kiri = i % 2 === 0;
        const dx = (kiri ? -1 : 1) * 1500 * (1 - c);
        return (
          <g key={i} transform={`translate(${(kiri ? 260 : 820) + dx} ${120 + i * 190}) rotate(${(kiri ? 1 : -1) * (8 + acak(i) * 18)})`}>
            <path d="M-620 0 C -300 -260 300 -250 640 0 C 300 250 -300 260 -620 0 Z" fill={["#6E9B3A", "#3F6B2F", "#86B04A"][i % 3]} stroke="#23401B" strokeWidth="8" />
            <path d="M-620 0 L 640 0" stroke="#CFE59A" strokeWidth="12" />
          </g>
        );
      }),
    );
  if (jenis === "k-silau") return warna("radial-gradient(circle at 50% 45%, #FFFFF4 0%, #FFE23C 55%, #F2A900 100%)", c);
  if (jenis === "k-teduh") return warna("radial-gradient(circle at 50% 40%, #F4FBE4 0%, #9CC56A 55%, #2F5527 100%)", c);
  if (jenis === "k-tanah") {
    const y = tutup ? H * (1 - p) : -H * 1.1 * p;
    return full(
      <g transform={`translate(0 ${y})`}>
        <path d="M-20 0 C 200 90 380 -70 560 30 C 760 130 920 -40 1100 40 L 1100 1960 C 900 1880 700 2040 500 1940 C 300 1850 150 2010 -20 1930 Z" fill="#8A5A36" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={acak(i) * W} cy={120 + acak(i + 4) * 1650} r={6 + acak(i + 9) * 20} fill="#5A3A22" opacity=".8" />)}
      </g>,
    );
  }
  if (jenis === "k-pudar") return warna("#140D0A", c);
  return null;
};

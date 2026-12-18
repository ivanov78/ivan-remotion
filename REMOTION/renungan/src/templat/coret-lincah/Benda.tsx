// Pustaka benda cerita untuk "Coret Lincah": digambar dari kode, gaya sama dengan Ceko (garis tinta tebal, warna datar).
// Semua koordinat dalam piksel kanvas 1080x1920. y adalah titik pijak di lantai kecuali dinyatakan lain.
import { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile } from "remotion";

const INK = "#17141f";
const sw = 9;
const ez = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};
const back = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  const k = 1.70158;
  return 1 + (k + 1) * Math.pow(c - 1, 3) + k * Math.pow(c - 1, 2);
};

export type BendaT = {
  t: "bunga" | "benih" | "angin" | "matahari" | "awan" | "tanah" | "sempit" | "penyiram" | "kota" | "tanya" | "hati" | "sinar" | "beton" | "rumput" | "lampu";
  x?: number;
  y?: number;
  s?: number;
  mekar?: boolean;
  kosong?: boolean;
};

export const Bunga = ({ x, y, s = 1, f, mekar = false }: { x: number; y: number; s?: number; f: number; mekar?: boolean }) => {
  const grow = ez(f / 26);
  const open = mekar ? back((f - 14) / 20) : 0;
  const h = 330 * s * grow;
  const sway = Math.sin(f / 14) * 7 * s + Math.sin(f / 5) * 2;
  const top: [number, number] = [x + sway * 2, y - h];
  const leaf = (k: number, dir: number) => {
    const py = y - h * k;
    const px = x + sway * 2 * k;
    const L = 78 * s * grow;
    return <path d={`M${px} ${py} Q${px + dir * L * 0.6} ${py - L * 0.9} ${px + dir * L} ${py - L * 0.25} Q${px + dir * L * 0.4} ${py + L * 0.1} ${px} ${py} Z`} fill="#3bb273" stroke={INK} strokeWidth={sw - 2} strokeLinejoin="round" />;
  };
  return (
    <g>
      <path d={`M${x} ${y} Q${x + sway * 0.5} ${y - h * 0.5} ${top[0]} ${top[1]}`} fill="none" stroke={INK} strokeWidth={sw + 6} strokeLinecap="round" />
      <path d={`M${x} ${y} Q${x + sway * 0.5} ${y - h * 0.5} ${top[0]} ${top[1]}`} fill="none" stroke="#3bb273" strokeWidth={sw - 1} strokeLinecap="round" />
      {leaf(0.3, -1)}
      {leaf(0.52, 1)}
      <g transform={`translate(${top[0]} ${top[1]}) rotate(${sway})`}>
        {mekar ? (
          <g transform={`scale(${0.2 + 0.8 * open})`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <ellipse key={i} cx={0} cy={-52 * s} rx={30 * s} ry={50 * s} fill="#ffd23f" stroke={INK} strokeWidth={sw - 2} transform={`rotate(${i * 60})`} />
            ))}
            <circle r={30 * s} fill="#ff8c1a" stroke={INK} strokeWidth={sw - 2} />
            <circle cx={-8 * s} cy={-6 * s} r={4 * s} fill={INK} />
            <circle cx={8 * s} cy={-6 * s} r={4 * s} fill={INK} />
            <path d={`M${-9 * s} ${8 * s} Q0 ${18 * s} ${9 * s} ${8 * s}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={-24 * s} rx={20 * s} ry={32 * s} fill="#9be564" stroke={INK} strokeWidth={sw - 2} />
            <path d={`M${-20 * s} ${-14 * s} Q0 ${-4 * s} ${20 * s} ${-14 * s}`} fill="none" stroke={INK} strokeWidth={5} />
          </g>
        )}
      </g>
    </g>
  );
};

export const Beton = ({ lantai, cx = 540, f }: { lantai: number; cx?: number; f: number }) => {
  const retak = ez(f / 14);
  return (
    <g>
      <rect x={0} y={lantai} width={1080} height={1920 - lantai} fill="#9aa1a9" />
      {[180, 540, 900].map((px) => (
        <path key={px} d={`M${px} ${lantai} L${px} 1920`} stroke="#7d848c" strokeWidth={6} />
      ))}
      <path d={`M0 ${lantai + 150} L1080 ${lantai + 150}`} stroke="#7d848c" strokeWidth={6} />
      <rect x={0} y={lantai - 8} width={1080} height={22} fill="#b9bfc6" stroke={INK} strokeWidth={sw} />
      <path
        d={`M${cx} ${lantai + 4} L${cx - 18} ${lantai + 40 * retak} L${cx + 16} ${lantai + 82 * retak} L${cx - 14} ${lantai + 130 * retak} L${cx + 10} ${lantai + 176 * retak}`}
        fill="none"
        stroke={INK}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

export const Rumput = ({ lantai }: { lantai: number }) => (
  <g>
    <rect x={0} y={lantai} width={1080} height={1920 - lantai} fill="#5cb85c" />
    <rect x={0} y={lantai - 8} width={1080} height={20} fill="#7ed957" stroke={INK} strokeWidth={sw} />
  </g>
);

export const Benih = ({ x, y, s = 1, f, rot = 0 }: { x: number; y: number; s?: number; f: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot + Math.sin(f / 9) * 14}) scale(${s})`}>
    <path d="M0 0 L0 -60" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={0} cy={10} rx={8} ry={18} fill="#8a5a3c" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 13 }).map((_, i) => {
      const a = (-80 + i * (160 / 12)) * (Math.PI / 180);
      const L = 58;
      return (
        <g key={i}>
          <path d={`M0 -60 L${Math.sin(a) * L} ${-60 - Math.cos(a) * L}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={Math.sin(a) * L} cy={-60 - Math.cos(a) * L} r={5} fill="#fff" stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

export const Angin = ({ y, f, n = 3 }: { y: number; f: number; n?: number }) => (
  <g opacity={0.95}>
    {Array.from({ length: n }).map((_, i) => {
      const off = (((f * (16 + i * 5) + i * 420) % 1700) + 1700) % 1700 - 340;
      const yy = y + i * 70 + Math.sin(f / 10 + i) * 8;
      return <path key={i} d={`M${off} ${yy} C${off + 70} ${yy - 36} ${off + 140} ${yy + 36} ${off + 210} ${yy} S${off + 300} ${yy - 14} ${off + 330} ${yy - 4}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />;
    })}
  </g>
);

export const Matahari = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${f * 0.8})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d="M0 -96 L0 -134" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d="M0 -96 L0 -134" stroke="#ffd23f" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r={80} fill="#ffd23f" stroke={INK} strokeWidth={sw} />
    <circle cx={-26} cy={-10} r={7} fill={INK} />
    <circle cx={26} cy={-10} r={7} fill={INK} />
    <path d="M-30 20 Q0 52 30 20" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const Awan = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => (
  <g transform={`translate(${x + Math.sin(f / 40) * 24} ${y}) scale(${s})`} stroke={INK} strokeWidth={sw} fill="#fff">
    <circle cx={-60} cy={10} r={46} />
    <circle cx={0} cy={-14} r={62} />
    <circle cx={64} cy={10} r={48} />
    <rect x={-100} y={14} width={200} height={42} rx={20} stroke="none" />
    <path d="M-100 56 L100 56" stroke={INK} strokeWidth={sw} strokeLinecap="round" />
  </g>
);

export const Tanah = ({ x, y, s = 1, tipis = true }: { x: number; y: number; s?: number; tipis?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={tipis ? "M-90 0 Q-50 -34 0 -38 Q50 -34 90 0 Z" : "M-150 0 Q-90 -80 0 -90 Q90 -80 150 0 Z"} fill="#8a5a3c" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    {[-40, 10, 46, -10].map((d, i) => (
      <circle key={i} cx={d} cy={-10 - (i % 2) * 8} r={5} fill="#5e3b25" />
    ))}
  </g>
);

export const Sempit = ({ lantai, f, cx = 540 }: { lantai: number; f: number; cx?: number }) => {
  const t = ez(f / 24);
  const gap = 520 - 300 * t;
  const bata = (x0: number, dir: number) => (
    <g>
      <rect x={dir < 0 ? x0 - 520 : x0} y={lantai - 760} width={520} height={760} fill="#c0643a" stroke={INK} strokeWidth={sw} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${dir < 0 ? x0 - 520 : x0} ${lantai - 760 + i * 84} L${dir < 0 ? x0 : x0 + 520} ${lantai - 760 + i * 84}`} stroke="#8e4524" strokeWidth={5} />
      ))}
    </g>
  );
  return (
    <g>
      {bata(cx - gap / 2, -1)}
      {bata(cx + gap / 2, 1)}
    </g>
  );
};

export const Penyiram = ({ x, y, s = 1, f, kosong = false }: { x: number; y: number; s?: number; f: number; kosong?: boolean }) => {
  const miring = kosong ? 0 : -22 + Math.sin(f / 8) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${miring} 0 -70)`}>
        <path d="M-70 -120 Q-70 -10 -60 0 L60 0 Q70 -10 70 -120 Z" fill={kosong ? "#aab4be" : "#3fa9f5"} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M70 -80 L150 -150 L168 -132 L88 -40 Z" fill={kosong ? "#aab4be" : "#3fa9f5"} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M-70 -100 Q-140 -100 -110 -40 Q-90 -14 -64 -24" fill="none" stroke={INK} strokeWidth={sw + 2} strokeLinecap="round" />
        {kosong && <path d="M-26 -78 L26 -34 M26 -78 L-26 -34" stroke="#e63946" strokeWidth={11} strokeLinecap="round" />}
      </g>
      {!kosong &&
        Array.from({ length: 6 }).map((_, i) => {
          const p = ((f * 0.07 + i / 6) % 1);
          return <ellipse key={i} cx={158 + p * 40 + i * 6} cy={-132 + p * 200} rx={7} ry={11} fill="#8ad4ff" stroke={INK} strokeWidth={4} opacity={1 - p * 0.6} />;
        })}
    </g>
  );
};

export const Kota = ({ lantai, f }: { lantai: number; f: number }) => {
  const gedung = [
    [20, 360, 130, "#7a86a8"], [160, 520, 110, "#6b779a"], [280, 420, 150, "#8793b3"], [440, 600, 120, "#6b779a"], [570, 380, 140, "#7a86a8"],
    [720, 540, 120, "#6b779a"], [850, 440, 130, "#8793b3"], [990, 360, 100, "#7a86a8"],
  ] as const;
  return (
    <g opacity={0.55}>
      {gedung.map(([x, h, w, c], i) => (
        <g key={i}>
          <rect x={x} y={lantai - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={6} />
          {Array.from({ length: Math.floor(h / 70) }).map((_, r) =>
            [0, 1].map((cc) => (
              <rect key={r + "-" + cc} x={x + 20 + cc * (w / 2 - 6)} y={lantai - h + 26 + r * 70} width={w / 2 - 28} height={30} fill={(Math.floor(f / 40) + r + cc + i) % 4 === 0 ? "#ffe66d" : "#4a5578"} />
            )),
          )}
        </g>
      ))}
    </g>
  );
};

export const Tanya = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => (
  <text x={x} y={y + Math.sin(f / 7) * 12} fontSize={240 * s} fontFamily="Anton, Impact, sans-serif" textAnchor="middle" fill="#ffd23f" stroke={INK} strokeWidth={10} paintOrder="stroke fill" transform={`rotate(${Math.sin(f / 9) * 8} ${x} ${y})`}>
    ?
  </text>
);

export const Hati = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => {
  const p = 1 + Math.abs(Math.sin(f / 7)) * 0.14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p})`}>
      <path d="M0 40 C-90 -20 -60 -86 0 -44 C60 -86 90 -20 0 40 Z" fill="#ef476f" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

export const Sinar = ({ x, lantai, f }: { x: number; lantai: number; f: number }) => (
  <g style={{ mixBlendMode: "screen" }} opacity={0.55 + 0.2 * Math.sin(f / 12)}>
    <path d={`M${x - 70} 0 L${x + 70} 0 L${x + 250} ${lantai} L${x - 250} ${lantai} Z`} fill="rgba(255,240,170,0.55)" />
    <path d={`M${x - 20} 0 L${x + 20} 0 L${x + 90} ${lantai} L${x - 90} ${lantai} Z`} fill="rgba(255,255,255,0.45)" />
  </g>
);

export const Lampu = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d="M0 -96 L0 -126" stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 45 + f})`} opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />
    ))}
    <circle r={62} fill="#fff3a8" stroke={INK} strokeWidth={sw} />
    <rect x={-26} y={58} width={52} height={36} rx={8} fill="#aab4be" stroke={INK} strokeWidth={sw - 2} />
  </g>
);

// Aset gambar dari Antigravity (public/coret-lincah/*.svg). Pivot = titik pijak/putar menurut manifest.
const Aset = ({ id, w, h, px, py, x, y, s = 1, rot = 0, sx = 1, sy = 1, o = 1 }: { id: string; w: number; h: number; px: number; py: number; x: number; y: number; s?: number; rot?: number; sx?: number; sy?: number; o?: number }) => {
  const url = staticFile(`coret-lincah/${id}.svg`);
  const [h0] = useState(() => delayRender(`aset ${id}`));
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const im = new window.Image();
    const ok = () => {
      setSiap(true);
      continueRender(h0);
    };
    im.onload = ok;
    im.onerror = ok;
    im.src = url;
  }, [url, h0]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sx} ${s * sy})`} opacity={siap ? o : 0}>
      <image href={url} x={-px} y={-py} width={w} height={h} />
    </g>
  );
};

export const Benda = ({ b, f, lantai }: { b: BendaT; f: number; lantai: number }) => {
  const y = b.y ?? lantai;
  const x = b.x;
  switch (b.t) {
    case "bunga": {
      const grow = ez(f / 26);
      const sway = Math.sin(f / 14) * 3;
      return b.mekar ? (
        <Aset id="bunga-mekar" w={420} h={480} px={210} py={460} x={x ?? 760} y={y} s={(b.s ?? 1.1) * 1.15} rot={sway} sx={0.4 + 0.6 * grow} sy={Math.max(0.02, grow)} />
      ) : (
        <Aset id="bunga-kuncup" w={360} h={420} px={180} py={400} x={x ?? 760} y={y} s={(b.s ?? 1.1) * 1.3} rot={sway} sx={0.4 + 0.6 * grow} sy={Math.max(0.02, grow)} />
      );
    }
    case "benih": {
      const dx = interpolate(f, [0, 90], [-260, 0], { extrapolateRight: "clamp" });
      const dy = interpolate(f, [0, 90], [-240, 0], { extrapolateRight: "clamp" });
      return <Aset id="benih-berbulu" w={320} h={340} px={160} py={170} x={(x ?? 760) + dx + Math.sin(f / 9) * 14} y={(b.y ?? 1000) + dy + Math.sin(f / 7) * 10} s={b.s ?? 1.1} rot={20 + Math.sin(f / 10) * 10} />;
    }
    case "angin":
      return <Aset id="angin-garis" w={540} h={260} px={270} py={130} x={540 + ((f * 7) % 1300) - 650} y={b.y ?? 980} s={1.5} o={0.85} />;
    case "matahari":
      return <Aset id="matahari" w={380} h={380} px={190} py={190} x={x ?? 880} y={b.y ?? 820} s={b.s ?? 0.9} rot={f * 0.6} />;
    case "awan":
      return <Aset id="awan" w={420} h={240} px={210} py={140} x={(x ?? 220) + Math.sin(f / 40) * 30} y={b.y ?? 840} s={b.s ?? 1} />;
    case "tanah":
      return <Aset id="tanah-subur" w={480} h={220} px={240} py={200} x={x ?? 760} y={y + 20} s={b.s ?? 1.3} />;
    case "sempit": {
      const t = ez(f / 24);
      const sk = b.s ?? 0.8;
      const gap = (560 - 300 * t) * sk;
      const cx = x ?? 540;
      return (
        <g>
          <Aset id="dinding-sempit-kiri" w={420} h={912} px={384} py={888} x={cx - gap / 2} y={lantai} s={sk} />
          <Aset id="dinding-sempit-kanan" w={420} h={912} px={36} py={888} x={cx + gap / 2} y={lantai} s={sk} />
        </g>
      );
    }
    case "penyiram":
      return b.kosong ? (
        <Aset id="penyiram-kosong" w={460} h={380} px={204} py={342} x={x ?? 780} y={y} s={b.s ?? 1.3} />
      ) : (
        <Aset id="penyiram-siram" w={520} h={440} px={204} py={342} x={x ?? 780} y={y} s={b.s ?? 1.3} rot={Math.sin(f / 8) * 2} />
      );
    case "kota":
      return <Aset id="kota-siluet" w={1080} h={572} px={540} py={560} x={540} y={lantai} s={1} />;
    case "tanya":
      return <Aset id="tanda-tanya" w={260} h={340} px={130} py={170} x={x ?? 800} y={(b.y ?? 1000) + Math.sin(f / 9) * 14} s={(b.s ?? 1) * 1.5} rot={Math.sin(f / 12) * 8} />;
    case "hati": {
      const p = 1 + Math.sin(f / 5) * 0.06;
      return <Aset id="hati" w={320} h={300} px={160} py={160} x={x ?? 800} y={b.y ?? 1000} s={(b.s ?? 1.3) * 1.2} sx={p} sy={p} />;
    }
    case "sinar":
      return <Aset id="sinar-cahaya" w={720} h={1280} px={360} py={0} x={x ?? 760} y={lantai - 1280} s={1} o={0.55 + Math.sin(f / 10) * 0.1} />;
    case "lampu":
      return <Aset id="lampu" w={340} h={380} px={170} py={356} x={x ?? 800} y={(b.y ?? 960) + Math.sin(f / 10) * 10} s={b.s ?? 1.2} />;
    case "beton":
      return <Beton lantai={lantai} cx={x ?? 760} f={f} />;
    case "rumput":
      return <Rumput lantai={lantai} />;
  }
};

// Kartu karusel: kotak putih bertepi tinta berisi satu benda kecil, masuk bergeser dari kanan.
export const Kartu = ({ cx, cy, benda, f, lantai }: { cx: number; cy: number; benda: BendaT; f: number; lantai: number }) => {
  const m = back(f / 16);
  const dx = (1 - Math.min(1, f / 16)) * 520;
  return (
    <g transform={`translate(${cx + dx} ${cy}) scale(${Math.max(0.01, m)})`} opacity={Math.min(1, f / 5)}>
      <rect x={-150} y={-170} width={300} height={340} rx={36} fill="#fffaf0" stroke={INK} strokeWidth={sw + 2} />
      <g transform="translate(0 80) scale(0.62)">
        <Benda b={{ ...benda, x: 0, y: 0, ...(benda.t === "sempit" ? { s: 0.4 } : {}) }} f={f} lantai={0} />
      </g>
      <circle cx={-110} cy={-130} r={22} fill="#ef476f" stroke={INK} strokeWidth={6} />
      <span style={{ display: "none" }}>{lantai}</span>
    </g>
  );
};

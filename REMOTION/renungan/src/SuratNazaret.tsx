// "Surat dari Nazaret": surat Maria kepada Elisabet, ditulis tangan di layar
// (tegaki) sambil suara Romo, dengan sketsa yang tergambar mengikuti ucapan.
// Waktu diambil dari src/transkrip-nazaret.json dan jeda suara (silencedetect).
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { b, k, prog, Seg, Tulis, useMs } from "./nazaret/alat";
import { SENI } from "./nazaret/seni";
import { Band } from "./shapes";
import { AMAN, C, msToFrame } from "./theme";

/** Suara selesai pada 80,1 detik; sisanya jeda penutup. */
export const NAZARET_MS = 84500;
export const NAZARET_FRAME = msToFrame(NAZARET_MS);

/** Musik 22 dB di bawah suara, naik ke 18 dB saat "Aku gembira"; pudar masuk 2 dtk dan keluar 4,5 dtk. */
const volumeMusik = (frame: number) => {
  const ms = (frame * 1000) / 30;
  const dasar = 0.146 + 0.084 * prog(ms, 40000, 6000);
  const masuk = prog(ms, 0, 2000);
  const keluar = 1 - prog(ms, NAZARET_MS - 4500, 4500);
  return dasar * masuk * keluar;
};

type Baris = {
  m: number;
  d: number;
  u: number;
  seg: Seg[];
  huruf?: "caveat" | "italianno";
  rata?: "kiri" | "tengah";
};
type Halaman = { dari: number; ke: number; baris: Baris[]; atas?: number };

const H: Halaman[] = [
  {
    dari: 600,
    ke: 3200,
    atas: 20,
    baris: [
      { m: 850, d: 1900, u: 128, seg: [b("Surat dari "), k("Nazaret", true)] },
    ],
  },
  {
    dari: 3100,
    ke: 11000,
    baris: [
      { m: 3250, d: 800, u: 92, seg: [b("Elisabet,")] },
      {
        m: 5100,
        d: 1900,
        u: 84,
        seg: [b("aku sedang mengemas "), k("bekal,", true)],
      },
      { m: 7600, d: 1900, u: 84, seg: [b("tapi hatiku lebih "), k("penuh")] },
    ],
  },
  {
    dari: 11200,
    ke: 15900,
    baris: [
      { m: 11300, d: 1200, u: 88, seg: [b("Kata malaikat,")] },
      { m: 12850, d: 1500, u: 88, seg: [b("engkau disebut mandul,")] },
      { m: 14450, d: 1100, u: 96, seg: [b("kini "), k("mengandung.", true)] },
    ],
  },
  {
    dari: 16000,
    ke: 19900,
    baris: [
      { m: 16100, d: 1100, u: 88, seg: [b("Kabar itu membuat")] },
      { m: 17300, d: 1200, u: 88, seg: [b("kakiku ingin segera")] },
      { m: 18700, d: 1000, u: 112, seg: [k("berjalan.", true)] },
    ],
  },
  {
    dari: 20000,
    ke: 26000,
    baris: [
      { m: 20100, d: 1800, u: 82, seg: [b("Aku pun menyimpan sesuatu")] },
      { m: 21800, d: 1200, u: 82, seg: [b("di dalam diriku.")] },
      { m: 23300, d: 1600, u: 82, seg: [b("Belum bisa aku jelaskan")] },
      { m: 24800, d: 1100, u: 82, seg: [b("kepada siapa pun.")] },
    ],
  },
  {
    dari: 26000,
    ke: 29400,
    baris: [
      {
        m: 26200,
        d: 1600,
        u: 100,
        seg: [b("seperti biji "), k("gandum", true)],
      },
      { m: 27900, d: 1200, u: 100, seg: [b("di bawah tanah.")] },
    ],
  },
  {
    dari: 29500,
    ke: 31900,
    baris: [
      { m: 29650, d: 700, u: 150, seg: [b("Diam,")] },
      { m: 30150, d: 1500, u: 150, seg: [b("tapi "), k("hidup.", true)] },
    ],
  },
  {
    dari: 32000,
    ke: 34900,
    baris: [
      { m: 32100, d: 1500, u: 92, seg: [b("Semalaman lampu minyak")] },
      { m: 33650, d: 1200, u: 92, seg: [b("tidak "), k("padam.")] },
    ],
  },
  {
    dari: 35000,
    ke: 37900,
    baris: [
      { m: 35150, d: 1400, u: 92, seg: [b("Aku tidak mengerti")] },
      { m: 36750, d: 1000, u: 92, seg: [b("semuanya.")] },
    ],
  },
  {
    dari: 38000,
    ke: 40900,
    baris: [
      { m: 38150, d: 1700, u: 84, seg: [b("Tapi aku sudah berkata,")] },
      { m: 40000, d: 700, u: 250, seg: [k("Ya.")] },
    ],
  },
  {
    dari: 41000,
    ke: 43900,
    baris: [
      { m: 41100, d: 900, u: 96, seg: [b("Anehnya,")] },
      { m: 42150, d: 1200, u: 96, seg: [b("aku tidak takut.")] },
    ],
  },
  {
    dari: 44000,
    ke: 48900,
    baris: [
      { m: 44250, d: 1100, u: 128, seg: [k("Aku gembira,", true)] },
      {
        m: 45650,
        d: 2200,
        u: 88,
        seg: [b("justru selagi masih "), k("menunggu.")],
      },
    ],
  },
  {
    dari: 49000,
    ke: 51900,
    baris: [
      { m: 49100, d: 1400, u: 92, seg: [b("Pagi ini tempayan")] },
      {
        m: 50550,
        d: 1300,
        u: 92,
        seg: [b("di sumur terasa "), k("ringan.", true)],
      },
    ],
  },
  {
    dari: 52000,
    ke: 54900,
    baris: [
      {
        m: 52100,
        d: 1700,
        u: 92,
        seg: [b("Ada "), k("lagu", true), b(" yang mulai tumbuh")],
      },
      { m: 53950, d: 800, u: 92, seg: [b("di dadaku.")] },
    ],
  },
  {
    dari: 55000,
    ke: 58900,
    baris: [
      { m: 55100, d: 1300, u: 92, seg: [b("Hatiku bergembira")] },
      { m: 56500, d: 900, u: 92, seg: [b("karena Allah,")] },
      { m: 57500, d: 1300, u: 112, seg: [k("Juruselamatku.", true)] },
    ],
  },
  {
    dari: 59000,
    ke: 63900,
    baris: [
      { m: 59100, d: 1700, u: 92, seg: [b("Penantian terasa "), k("berat")] },
      { m: 61300, d: 2000, u: 92, seg: [b("bila dipikul seorang diri.")] },
    ],
  },
  {
    dari: 64000,
    ke: 67900,
    baris: [
      { m: 64100, d: 1500, u: 92, seg: [b("Karena itu aku memilih")] },
      {
        m: 65900,
        d: 1400,
        u: 108,
        seg: [k("berjalan", true), b(" kepadamu.")],
      },
    ],
  },
  {
    dari: 68000,
    ke: 72900,
    baris: [
      { m: 68100, d: 1000, u: 92, seg: [b("Mulai hari ini,")] },
      { m: 70150, d: 1200, u: 92, seg: [b("penantian kita")] },
      { m: 71500, d: 1300, u: 120, seg: [b("tidak lagi "), k("sepi.", true)] },
    ],
  },
  {
    dari: 73000,
    ke: 78000,
    baris: [
      { m: 73150, d: 2000, u: 92, seg: [b("Tunggu aku di ambang pintu")] },
      { m: 75300, d: 1800, u: 92, seg: [b("rumahmu, "), k("Elisabet.", true)] },
    ],
  },
  {
    dari: 78200,
    ke: 99999,
    atas: 40,
    baris: [
      {
        m: 78350,
        d: 1900,
        u: 300,
        huruf: "italianno",
        rata: "tengah",
        seg: [k("Maria")],
      },
    ],
  },
];

/** Kecilkan huruf bila satu baris lebih lebar dari area aman. */
const muat = (x: Baris) => {
  const panjang = x.seg.reduce((n, s) => n + s.t.length, 0);
  if (x.rata === "tengah") return x.u;
  return Math.min(x.u, Math.max(84, Math.floor(AMAN.width / (panjang * 0.4))));
};

/** Satu halaman tulisan: masuk, ditulis, lalu memudar. */
const Halaman: React.FC<{ h: Halaman }> = ({ h }) => {
  const ms = useMs();
  if (ms < h.dari - 300 || ms > h.ke + 600) return null;
  const masuk = prog(ms, h.dari - 200, 250);
  const keluar = 1 - prog(ms, h.ke, 450);
  const naik = (1 - keluar) * -18;
  return (
    <div
      style={{
        position: "absolute",
        left: AMAN.left,
        top: AMAN.top + (h.atas ?? 0),
        width: AMAN.width,
        opacity: masuk * keluar,
        transform: `translateY(${naik}px)`,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {h.baris.map((x, i) => (
        <Tulis
          key={i}
          seg={x.seg}
          mulai={x.m}
          durasi={x.d}
          ukuran={muat(x)}
          huruf={x.huruf}
          rata={x.rata}
        />
      ))}
    </div>
  );
};

/** Gambar yang bertukar dengan pudar; berada di bawah tulisan. */
const Seni: React.FC = () => {
  const ms = useMs();
  return (
    <>
      {SENI.map(({ dari, ke, node: Node }, i) => {
        if (ms < dari - 400 || ms > ke + 500) return null;
        const masuk = i === 0 ? 1 : prog(ms, dari - 100, 450);
        const keluar = i === SENI.length - 1 ? 1 : 1 - prog(ms, ke - 100, 450);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 40,
              top: 800,
              width: 800,
              height: 800,
              transform: "scale(1.12)",
              transformOrigin: "top left",
              opacity: masuk * keluar,
            }}
          >
            <svg
              width={800}
              height={800}
              viewBox="0 0 800 800"
              style={{ overflow: "visible" }}
            >
              <Node />
            </svg>
          </div>
        );
      })}
    </>
  );
};

export const SuratNazaret: React.FC = () => {
  const ms = useMs();
  const hanyut = interpolate(ms, [0, NAZARET_MS], [1, 1.035]);
  const redup = 1 - prog(ms, NAZARET_MS - 1200, 1200);
  return (
    <AbsoluteFill style={{ backgroundColor: C.cream }}>
      <Audio src={staticFile("surat-nazaret.mp4")} />
      {/* Summit (Alex-Productions, CC BY 3.0): mulai 16 dtk trek agar jeda jatuh
          sesudah "Ya." dan musik hangat kembali di detik 44 video. */}
      <Audio
        src={staticFile("summit.mp3")}
        trimBefore={16 * 30}
        volume={volumeMusik}
      />
      {/* kertas: cahaya lembut di tengah, tepi sedikit gelap */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 42%, #FBF7EC 0%, ${C.cream} 55%, ${C.oat} 100%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: redup }}>
        <AbsoluteFill style={{ transform: `scale(${hanyut})` }}>
          <Seni />
          {H.map((h, i) => (
            <Halaman key={i} h={h} />
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0 }}>
        <Band id="nz-atas" width={1080} height={44} />
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0 }}>
        <Band id="nz-bawah" width={1080} height={44} />
      </div>
    </AbsoluteFill>
  );
};

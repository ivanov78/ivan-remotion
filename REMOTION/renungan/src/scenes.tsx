import React from "react";
import { Draw, Drop, Fade, Move, Pop, Pulse, Shake } from "./anim";
import type { NamaPalet } from "./palet";
import { RoughCircle, RoughPath, RoughRect } from "./rough";
import { Bubble, Ear, Face, Heart, line, Lock, Person, Sun } from "./shapes";
import { C } from "./theme";

/** [teks, waktu ucap (ms), 1 = kata kunci] */
export type Word = [string, number, 1?];

export type Scene = {
  start: number;
  words: Word[];
  label?: string;
  title?: boolean;
  /** Tirai songke menutup saat babak berganti. */
  curtain?: boolean;
  /** Cara adegan ini masuk. Bawaan: "pudar". */
  transisi?: "pudar" | "geser" | "usap";
  /** Gambar, dalam area 900 x 780. */
  art: React.ReactNode;
};

/** Warna video: "krem" (gaya lama), "songke", atau "lingko". */
export const PALET: NamaPalet = "songke";

/** Nama file suara di folder public/, atau null bila belum ada. */
export const AUDIO: string | null = "jaga-rahasia.mp4";

/**
 * Awal kartu penutup: sekitar 100 ms sesudah suara selesai (54,2 detik).
 * Kalimat "Sampai jumpa di video selanjutnya" di akhir transkrip adalah
 * tebakan Whisper pada hening, bukan ucapan, jadi tidak dipakai.
 */
export const END_MS = 54300;
export const TOTAL_MS = END_MS + 7000;

/** Isi kartu penutup. Ayat diisi hanya setelah disetujui dan dicocokkan. */
export const PENUTUP = {
  judul: "JAGA RAHASIA",
  pesan: "Wajah yang utuh tak perlu diingat-ingat.",
  ayat: "Siapa mengumpat, membuka rahasia, tetapi siapa yang setia, menutupi perkara.",
  rujukan: "Amsal 11:13",
  /** Tirai dua sisi di akhir video. Isi true hanya bila diminta. */
  tirai: false,
  tulisanTirai: "Terima kasih",
};

// Waktu kata berasal dari src/transkrip.json (dibulatkan ke awal frasa).
// Area gambar: 900 x 780.
export const SCENES: Scene[] = [
  // 1. Judul
  {
    start: 0,
    title: true,
    words: [
      ["Jaga", 1000],
      ["Rahasia", 1500, 1],
    ],
    art: (
      <>
        <Pop at={0}>
          <RoughCircle x={450} y={410} r={290} fill={C.oat} />
        </Pop>
        <Pop at={400}>
          <Face x={450} y={400} r={190} mood="diam" />
        </Pop>
        <Drop at={1500}>
          <Lock x={450} y={540} s={1.15} />
        </Drop>
      </>
    ),
  },
  // 2. Membisikkan di belakang
  {
    start: 3000,
    transisi: "geser",
    words: [
      ["Pernah", 3000],
      ["membisikkan", 3300, 1],
      ["sesuatu", 4000],
      ["tentang", 5000],
      ["seseorang", 5200],
      ["di", 5500],
      ["belakangnya?", 5600],
    ],
    art: (
      <>
        <Draw at={3000} d="M40 720 H860" />
        <Pop at={3000}>
          <Person x={150} y={720} s={1.1} fill={C.red} mood="datar" />
        </Pop>
        <Pop at={3300}>
          <Person x={350} y={720} s={1.1} fill={C.wood} mood="datar" />
        </Pop>
        <Pop at={3600}>
          <Bubble x={140} y={210} w={250} h={120} />
        </Pop>
        <Pop at={5200}>
          <Person x={730} y={720} s={1.1} fill={C.green} mood="senyum" />
        </Pop>
      </>
    ),
  },
  // 3. Senyum manis
  {
    start: 6000,
    words: [
      ["Lalu", 6000],
      ["menyapanya", 6200],
      ["dengan", 7000],
      ["senyum", 7300, 1],
      ["paling", 7700],
      ["manis", 8100],
      ["beberapa", 8500],
      ["menit", 9000],
      ["kemudian?", 9300],
    ],
    art: (
      <>
        <Pop at={6000}>
          <RoughCircle x={450} y={390} r={300} fill={C.oat} />
        </Pop>
        <Pop at={7300}>
          <Face x={450} y={390} r={220} mood="senyum" fill={C.marker} />
        </Pop>
        <Pop at={8100}>
          <Heart x={760} y={170} s={0.9} />
        </Pop>
        <Pop at={8500}>
          <Heart x={150} y={250} s={0.6} />
        </Pop>
      </>
    ),
  },
  // 4. Basa-basi atau munafik
  {
    start: 10000,
    transisi: "usap",
    words: [
      ["Kita", 10000],
      ["menyebutnya", 10300],
      ["basa-basi,", 11200, 1],
      ["padahal", 12200],
      ["namanya", 13100],
      ["munafik.", 14000, 1],
    ],
    art: (
      <>
        <Pop at={10000}>
          <Face x={300} y={380} r={170} mood="senyum" fill={C.marker} />
        </Pop>
        <Pop at={12200}>
          <Face x={640} y={380} r={170} mood="sedih" />
        </Pop>
        <Shake at={14000}>
          <Draw
            at={14000}
            d="M100 640 L800 640"
            stroke={C.red}
            width={12}
          />
        </Shake>
      </>
    ),
  },
  // 5. Pertama: murah dan mahal
  {
    start: 15000,
    curtain: true,
    label: "Pertama",
    words: [
      ["Bisikan", 16100],
      ["itu", 16400],
      ["murah.", 16600, 1],
      ["Akibatnya", 17100],
      ["mahal.", 18300, 1],
    ],
    art: (
      <>
        <Pop at={16100}>
          <Bubble x={90} y={250} w={230} h={110} />
        </Pop>
        <Pop at={16600}>
          <RoughCircle x={205} y={560} r={70} fill={C.marker} />
        </Pop>
        <Drop at={18300}>
          <RoughPath
            d="M560 700 L590 430 L690 380 L790 440 L810 700 Z"
            fill={C.red}
            strokeWidth={8}
          />
        </Drop>
      </>
    ),
  },
  // 6. Kalimat berjalan jauh
  {
    start: 19000,
    label: "Pertama",
    words: [
      ["Kalimat", 19000],
      ["yang", 19600],
      ["kita", 19900],
      ["titipkan", 20200, 1],
      ["ke", 20900],
      ["satu", 21100],
      ["telinga", 21400, 1],
      ["bisa", 22000],
      ["berjalan", 22300],
      ["jauh.", 22700, 1],
    ],
    art: (
      <>
        <Pop at={19000}>
          <Bubble x={60} y={240} w={200} h={100} />
        </Pop>
        <Pop at={21400}>
          <Ear x={450} y={300} s={1.6} />
        </Pop>
        <Move at={22300} x={300} dur={40}>
          <Pop at={22300}>
            <Bubble x={450} y={560} w={160} h={80} tail="kanan" />
          </Pop>
        </Move>
        <Draw
          at={22300}
          d="M120 700 C300 640 500 760 840 690"
          stroke={C.yellow}
          width={9}
          dur={40}
        />
      </>
    ),
  },
  // 7. Tak lagi milik kita
  {
    start: 23000,
    transisi: "geser",
    label: "Pertama",
    words: [
      ["Ia", 23000],
      ["tak", 23500],
      ["lagi", 23600],
      ["milik", 24000, 1],
      ["kita.", 24500, 1],
    ],
    art: (
      <>
        <Pop at={23000}>
          <Person x={250} y={720} s={1.5} fill={C.wood} mood="sedih" />
        </Pop>
        <Move at={24000} x={520} y={-120} dur={50}>
          <Pop at={23500}>
            <Bubble x={190} y={200} w={190} h={96} dots={false} />
          </Pop>
        </Move>
      </>
    ),
  },
  // 8. Kedua: senyum di depan
  {
    start: 25000,
    curtain: true,
    label: "Kedua",
    words: [
      ["Senyum", 25600, 1],
      ["di", 26000],
      ["depan", 26400],
      ["tidak", 26600],
      ["menghapus", 27000],
      ["kata", 27800, 1],
      ["di", 28100],
      ["belakang.", 28300],
    ],
    art: (
      <>
        <Pop at={25600}>
          <Face x={300} y={380} r={200} mood="senyum" fill={C.marker} />
        </Pop>
        <Pop at={27800}>
          <Bubble x={560} y={200} w={260} h={130} tail="kiri" />
        </Pop>
        <Pop at={27800}>
          <RoughRect
            x={600}
            y={470}
            width={200}
            height={230}
            fill={C.oat}
            strokeWidth={7}
          />
        </Pop>
      </>
    ),
  },
  // 9. Merasakan
  {
    start: 29000,
    words: [
      ["Orang", 29000],
      ["mungkin", 29500],
      ["tidak", 29700],
      ["mendengar,", 30000],
      ["tapi", 30600],
      ["sering", 30900],
      ["merasakan.", 31200, 1],
    ],
    art: (
      <>
        <Pop at={29000}>
          <Person x={450} y={720} s={1.6} fill={C.green} mood="datar" />
        </Pop>
        <Pop at={31200}>
          <Pulse at={31200}>
            <Heart x={450} y={300} s={1.2} />
          </Pulse>
        </Pop>
      </>
    ),
  },
  // 10. Ketiga: rahasia adalah titipan
  {
    start: 32000,
    curtain: true,
    label: "Ketiga",
    words: [
      ["Rahasia", 32900, 1],
      ["adalah", 34000],
      ["titipan,", 34100, 1],
      ["bukan", 34900],
      ["bahan", 35400],
      ["obrolan.", 35900],
    ],
    art: (
      <>
        <Pop at={32900}>
          <RoughCircle x={450} y={410} r={290} fill={C.oat} />
        </Pop>
        <Drop at={34100}>
          <Lock x={450} y={440} s={1.5} />
        </Drop>
      </>
    ),
  },
  // 11. Katakan langsung
  {
    start: 37000,
    transisi: "usap",
    words: [
      ["Kalau", 37000],
      ["ada", 37400],
      ["yang", 37800],
      ["mengganjal,", 37900],
      ["katakan", 38900, 1],
      ["langsung", 39400],
      ["dengan", 40000],
      ["santun.", 40500, 1],
    ],
    art: (
      <>
        <Pop at={37000}>
          <Person x={180} y={720} s={1.2} fill={C.red} mood="datar" />
        </Pop>
        <Pop at={37900}>
          <Person x={720} y={720} s={1.2} fill={C.green} mood="datar" />
        </Pop>
        <Pop at={38900}>
          <Bubble x={150} y={170} w={260} h={120} tail="kiri" />
        </Pop>
      </>
    ),
  },
  // 12. Diam saja
  {
    start: 41000,
    words: [
      ["Kalau", 41000],
      ["tak", 41400],
      ["sanggup,", 41600],
      ["diam", 42300, 1],
      ["saja.", 42500],
    ],
    art: (
      <>
        <Pop at={41000}>
          <RoughCircle x={450} y={390} r={290} fill={C.oat} />
        </Pop>
        <Pop at={42300}>
          <Face x={450} y={390} r={190} mood="diam" />
        </Pop>
      </>
    ),
  },
  // 13. Diam yang jujur
  {
    start: 43000,
    transisi: "geser",
    words: [
      ["Diam", 43000, 1],
      ["yang", 43500],
      ["jujur", 43700, 1],
      ["lebih", 44100],
      ["bersih", 44500],
      ["daripada", 45000],
      ["manis", 45700],
      ["yang", 46200],
      ["palsu.", 46500, 1],
    ],
    art: (
      <>
        <Pop at={43000}>
          <Face x={260} y={380} r={170} mood="diam" fill={C.white} />
        </Pop>
        <Pop at={45700}>
          <Face x={650} y={380} r={170} mood="senyum" fill={C.marker} />
        </Pop>
        <Draw
          at={46500}
          d="M520 230 L780 530 M780 230 L520 530"
          stroke={C.red}
          width={14}
        />
      </>
    ),
  },
  // 14. Orang yang sama
  {
    start: 47000,
    words: [
      ["Jadilah", 47000],
      ["orang", 47600],
      ["yang", 48100],
      ["sama,", 48400, 1],
      ["di", 49100],
      ["depan", 49250],
      ["maupun", 49400],
      ["di", 49500],
      ["belakang.", 49600],
    ],
    art: (
      <>
        <Pop at={47000}>
          <Person x={260} y={720} s={1.4} fill={C.green} mood="senyum" />
        </Pop>
        <Pop at={49100}>
          <Person x={640} y={720} s={1.4} fill={C.green} mood="senyum" />
        </Pop>
        <Fade at={49600}>
          <path d="M360 560 H540" fill="none" {...line(10, C.yellow)} />
        </Fade>
      </>
    ),
  },
  // 15. Wajah yang utuh
  {
    start: 51000,
    words: [
      ["Wajah", 51000],
      ["yang", 51500],
      ["utuh", 51900, 1],
      ["tak", 52400],
      ["perlu", 52700],
      ["diingat-ingat.", 53200],
    ],
    art: (
      <>
        <Pop at={51000}>
          <Sun x={450} y={390} r={170} />
        </Pop>
        <Pop at={51900}>
          <Face x={450} y={390} r={140} mood="senyum" fill={C.cream} />
        </Pop>
      </>
    ),
  },
];

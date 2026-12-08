import React from "react";
import { Easing } from "remotion";
import { Draw, Drop, Move, Pop, Pulse, Shake, useProgress } from "./anim";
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
  art: React.ReactNode;
};

/** Timbangan: bisikan ringan di kiri, akibat berat di kanan. */
const Balance: React.FC<{ lightAt: number; heavyAt: number }> = ({ lightAt, heavyAt }) => {
  const p = useProgress(heavyAt, 20, Easing.out(Easing.back(1.6)));
  const angle = -6 + p * 20;
  const rad = (angle * Math.PI) / 180;
  const end = (side: 1 | -1) => ({
    x: 450 + side * 300 * Math.cos(rad),
    y: 300 + side * 300 * Math.sin(rad),
  });
  const left = end(-1);
  const right = end(1);
  const pan = (x: number, y: number) => (
    <path
      d={`M${x} ${y} L${x - 100} ${y + 190} H${x + 100}Z M${x - 120} ${y + 190} C${x - 90} ${y + 250} ${x + 90} ${y + 250} ${x + 120} ${y + 190}Z`}
      fill={C.white}
      {...line(6)}
    />
  );
  return (
    <g>
      <path d={`M${left.x} ${left.y} L${right.x} ${right.y}`} {...line(14)} />
      <circle cx={450} cy={300} r={24} fill={C.yellow} {...line()} />
      {pan(left.x, left.y)}
      {pan(right.x, right.y)}
      <Pop at={lightAt}>
        <Bubble x={left.x - 70} y={left.y + 70} w={140} h={74} />
      </Pop>
      <Drop at={heavyAt}>
        <path
          d={`M${right.x - 90} ${right.y + 188} L${right.x - 66} ${right.y + 82} L${right.x + 8} ${right.y + 56} L${right.x + 84} ${right.y + 104} L${right.x + 94} ${right.y + 188}Z`}
          fill={C.red}
          {...line(8)}
        />
      </Drop>
    </g>
  );
};

/** Suara selesai sekitar 54,16 detik; sesudahnya kartu penutup. */
export const END_MS = 54300;
export const TOTAL_MS = END_MS + 7000;

// Area gambar: 900 x 780. Waktu kata berasal dari src/transkrip.json,
// awal tiap frasa ditepatkan dengan jeda pada audio.
export const SCENES: Scene[] = [
  {
    start: 0,
    title: true,
    words: [
      ["Jaga", 1334],
      ["Rahasia", 1700, 1],
    ],
    art: (
      <>
        <Pop at={0}>
          <circle cx={450} cy={410} r={290} fill={C.oat} />
        </Pop>
        <Draw at={200} dur={30} d="M450 120 a290 290 0 1 1 -0.1 0" />
        <Pop at={500}>
          <Face x={450} y={410} r={190} mood="diam" />
        </Pop>
        <Drop at={1700}>
          <Lock x={450} y={540} s={1.15} />
        </Drop>
      </>
    ),
  },
  {
    start: 3000,
    curtain: true,
    label: "Sehari-hari",
    words: [
      ["Pernah", 3087],
      ["membisikkan", 3330, 1],
      ["sesuatu", 4000],
      ["tentang", 5000],
      ["seseorang", 5240],
      ["di", 5540],
      ["belakangnya?", 5600],
    ],
    art: (
      <>
        <Draw at={3000} d="M40 720 H860" />
        <Pop at={3087}>
          <Person x={150} y={720} s={1.1} fill={C.red} mood="datar" />
        </Pop>
        <Pop at={3250}>
          <Person x={350} y={720} s={1.1} fill={C.wood} mood="datar" />
        </Pop>
        <Pop at={3500}>
          <Bubble x={140} y={220} w={250} h={120} />
        </Pop>
        <Pop at={5240}>
          <Person x={730} y={720} s={1.1} fill={C.green} mood="senyum" />
        </Pop>
        <Draw at={5600} d="M560 380 C540 470 540 590 560 690" stroke={C.red} width={10} />
      </>
    ),
  },
  {
    start: 6700,
    label: "Sehari-hari",
    words: [
      ["Lalu", 6924],
      ["menyapanya", 7060],
      ["dengan", 7100],
      ["senyum", 7340, 1],
      ["paling", 7730],
      ["manis", 8140],
      ["beberapa", 8470],
      ["menit", 9020],
      ["kemudian?", 9340],
    ],
    art: (
      <>
        <Pop at={6924}>
          <circle cx={450} cy={390} r={300} fill={C.oat} />
        </Pop>
        <Pop at={7340}>
          <Face x={450} y={390} r={220} mood="senyum" fill={C.marker} />
        </Pop>
        <Pop at={8140}>
          <Heart x={760} y={170} s={0.9} />
        </Pop>
        <Pop at={8300}>
          <Heart x={150} y={250} s={0.6} />
        </Pop>
        <Pop at={9020}>
          <circle cx={760} cy={620} r={92} fill={C.white} {...line()} />
          <path d="M760 620 V560 M760 620 L806 642" fill="none" {...line(9)} />
        </Pop>
      </>
    ),
  },
  {
    start: 10700,
    label: "Sehari-hari",
    words: [
      ["Kita", 10980],
      ["menyebutnya", 11100],
      ["basa-basi,", 11220],
      ["padahal", 13052],
      ["namanya", 13300],
      ["munafik.", 14000, 1],
    ],
    art: (
      <>
        <Pop at={10980}>
          <Bubble x={120} y={90} w={660} h={170} dots={false} />
          <text x={450} y={205} textAnchor="middle" fontSize={86} fontStyle="italic" fill={C.muted}>
            basa-basi
          </text>
        </Pop>
        <Draw at={13052} d="M200 180 L700 160" stroke={C.red} width={14} />
        <Pop at={13052}>
          <Face x={450} y={550} r={170} mood="datar" />
        </Pop>
        <Shake at={14000}>
          <Move at={14000} x={190} y={40}>
            <Pop at={13300}>
              <Face x={450} y={550} r={170} mood="senyum" fill={C.marker} />
            </Pop>
          </Move>
        </Shake>
      </>
    ),
  },
  {
    start: 15200,
    curtain: true,
    label: "Pertama",
    words: [
      ["Pertama,", 15565],
      ["bisikan", 16443],
      ["itu", 16500],
      ["murah.", 16620],
      ["Akibatnya", 17974],
      ["mahal.", 18260, 1],
    ],
    art: (
      <>
        <Draw at={15200} d="M150 720 H750" />
        <path d="M450 300 L390 710 H510Z" fill={C.wood} {...line()} />
        <Balance lightAt={16443} heavyAt={18260} />
      </>
    ),
  },
  {
    start: 19250,
    label: "Pertama",
    words: [
      ["Kalimat", 19556],
      ["yang", 19650],
      ["kita", 19900],
      ["titipkan", 20230],
      ["ke", 20890],
      ["satu", 21050],
      ["telinga", 21420],
      ["bisa", 22000],
      ["berjalan", 22270],
      ["jauh.", 22730, 1],
    ],
    art: (
      <>
        <Pop at={19556}>
          <Bubble x={40} y={90} w={270} h={140} />
        </Pop>
        <Pop at={21420}>
          <Ear x={210} y={430} s={1.1} />
        </Pop>
        <Draw at={22000} dur={30} d="M330 440 C480 250 540 640 800 600" stroke={C.red} />
        <Pop at={22270}>
          <Person x={520} y={760} s={0.65} fill={C.wood} mood="datar" />
        </Pop>
        <Pop at={22550}>
          <Person x={680} y={470} s={0.65} fill={C.green} mood="datar" />
        </Pop>
        <Pop at={22730}>
          <Person x={820} y={740} s={0.65} fill={C.red} mood="datar" />
        </Pop>
      </>
    ),
  },
  {
    start: 23300,
    label: "Pertama",
    words: [
      ["Ia", 23519],
      ["tak", 23600],
      ["lagi", 23750],
      ["milik", 23980, 1],
      ["kita.", 24540, 1],
    ],
    art: (
      <>
        <Draw at={23300} d="M40 720 H860" />
        <Pop at={23300}>
          <Person x={180} y={720} s={1.15} fill={C.wood} mood="sedih" />
        </Pop>
        <Draw at={23600} dur={30} d="M280 470 C420 520 470 300 660 220" stroke={C.muted} width={6} />
        <Move at={23600} x={440} y={-280} dur={34}>
          <path d="M180 470 L330 420 L250 540 L235 490Z" fill={C.white} {...line()} />
          <path d="M235 490 L330 420" fill="none" {...line(5)} />
        </Move>
      </>
    ),
  },
  {
    start: 25200,
    curtain: true,
    label: "Kedua",
    words: [
      ["Kedua,", 25526],
      ["senyum", 26424],
      ["di", 26500],
      ["depan", 26600],
      ["tidak", 26750],
      ["menghapus", 27030],
      ["kata", 27760],
      ["di", 28080],
      ["belakang.", 28270, 1],
    ],
    art: (
      <>
        <Draw at={25200} d="M40 720 H860" />
        <Pop at={26424}>
          <Person x={260} y={720} s={1.35} fill={C.wood} mood="senyum" />
        </Pop>
        <Pop at={27760}>
          <Bubble x={470} y={180} w={370} h={200} dots={false} />
        </Pop>
        <Draw
          at={28080}
          dur={22}
          d="M520 300 L560 250 L590 310 L635 245 L660 315 L705 250 L735 305 L790 260"
          stroke={C.red}
          width={11}
        />
        <Draw at={28270} d="M450 130 V690" stroke={C.muted} width={6} />
      </>
    ),
  },
  {
    start: 29300,
    label: "Kedua",
    words: [
      ["Orang", 29536],
      ["mungkin", 29600],
      ["tidak", 29710],
      ["mendengar,", 30010],
      ["tapi", 30640],
      ["sering", 30870],
      ["merasakan.", 31230, 1],
    ],
    art: (
      <>
        <Pop at={29536}>
          <Person x={450} y={750} s={1.9} fill={C.green} mood="sedih" />
        </Pop>
        <Pop at={30010}>
          <Ear x={130} y={300} s={0.8} />
        </Pop>
        <Draw at={30250} d="M60 210 L215 410" stroke={C.red} width={13} />
        <Pulse at={31900}>
          <Pop at={31230}>
            <Heart x={450} y={650} s={1} />
          </Pop>
        </Pulse>
      </>
    ),
  },
  {
    start: 32600,
    curtain: true,
    label: "Ketiga",
    words: [
      ["Ketiga,", 32847],
      ["rahasia", 33961],
      ["adalah", 34010],
      ["titipan,", 34060, 1],
      ["bukan", 34930],
      ["bahan", 35430],
      ["obrolan.", 35920],
    ],
    art: (
      <>
        <Pop at={33961}>
          <rect x={250} y={360} width={400} height={260} rx={28} fill={C.wood} {...line(8)} />
          <path d="M250 450 H650" {...line(8)} />
        </Pop>
        <Drop at={34060}>
          <Lock x={450} y={470} s={0.9} />
        </Drop>
        <Draw at={34400} d="M150 560 C170 700 300 720 450 700 C600 720 730 700 750 560" width={12} />
        <Pop at={35430}>
          <Bubble x={60} y={80} w={260} h={130} />
        </Pop>
        <Pop at={35600}>
          <Bubble x={580} y={80} w={260} h={130} tail="kanan" />
        </Pop>
        <Draw at={35920} d="M70 90 L310 220 M590 90 L830 220" stroke={C.red} width={14} />
      </>
    ),
  },
  {
    start: 37350,
    label: "Ketiga",
    words: [
      ["Kalau", 37605],
      ["ada", 37700],
      ["yang", 37820],
      ["mengganjal,", 37930],
      ["katakan", 38850],
      ["langsung", 39390, 1],
      ["dengan", 40010],
      ["santun.", 40480],
    ],
    art: (
      <>
        <Draw at={37350} d="M40 720 H860" />
        <Pop at={37605}>
          <Person x={210} y={720} s={1.25} fill={C.wood} mood="datar" />
        </Pop>
        <Pop at={37750}>
          <Person x={690} y={720} s={1.25} fill={C.green} mood="datar" />
        </Pop>
        <Pop at={37930}>
          <circle cx={210} cy={620} r={34} fill={C.red} {...line()} />
        </Pop>
        <Pop at={38850}>
          <Bubble x={190} y={170} w={430} h={160} />
        </Pop>
        <Draw at={39390} d="M340 490 H550 M510 450 L555 490 L510 530" stroke={C.red} width={12} />
        <Pop at={40480}>
          <Heart x={760} y={230} s={0.8} />
        </Pop>
      </>
    ),
  },
  {
    start: 41100,
    label: "Ketiga",
    words: [
      ["Kalau", 41340],
      ["tak", 41450],
      ["sanggup,", 41590],
      ["diam", 42330, 1],
      ["saja.", 42470, 1],
    ],
    art: (
      <>
        <Pop at={41340}>
          <circle cx={450} cy={390} r={300} fill={C.oat} />
        </Pop>
        <Pop at={41450}>
          <Face x={450} y={390} r={220} mood="diam" />
        </Pop>
        <Drop at={42330}>
          <rect x={422} y={420} width={56} height={260} rx={28} fill={C.wood} {...line()} />
        </Drop>
      </>
    ),
  },
  {
    start: 43250,
    curtain: true,
    label: "Bagi kita",
    words: [
      ["Diam", 43526],
      ["yang", 43600],
      ["jujur", 43680, 1],
      ["lebih", 44100],
      ["bersih", 44530],
      ["daripada", 45040],
      ["manis", 45730],
      ["yang", 46160],
      ["palsu.", 46510],
    ],
    art: (
      <>
        <Pop at={43526}>
          <path
            d="M230 130 C230 130 70 340 70 460 C70 560 140 630 230 630 C320 630 390 560 390 460 C390 340 230 130 230 130Z"
            fill={C.white}
            {...line(8)}
          />
        </Pop>
        <Draw at={44530} d="M130 470 C130 530 165 565 215 575" stroke={C.green} width={12} />
        <Pop at={45730}>
          <Face x={660} y={430} r={180} mood="senyum" fill={C.marker} />
        </Pop>
        <Draw
          at={46510}
          d="M690 250 L630 360 L700 430 L640 520 L670 610"
          stroke={C.red}
          width={11}
        />
      </>
    ),
  },
  {
    start: 47150,
    curtain: true,
    label: "Bagi kita",
    words: [
      ["Jadilah", 47393],
      ["orang", 47630],
      ["yang", 48080],
      ["sama,", 48430, 1],
      ["di", 49050],
      ["depan", 49080],
      ["maupun", 49370],
      ["di", 49540],
      ["belakang.", 49610],
    ],
    art: (
      <>
        <Draw at={47150} d="M40 720 H860" />
        <Pop at={47393}>
          <Person x={240} y={720} s={1.35} fill={C.wood} />
        </Pop>
        <Draw at={48430} d="M410 450 H490 M410 500 H490" stroke={C.red} width={14} />
        <Pop at={49080}>
          <Person x={660} y={720} s={1.35} fill={C.wood} />
        </Pop>
      </>
    ),
  },
  {
    start: 50850,
    label: "Bagi kita",
    words: [
      ["Wajah", 51109],
      ["yang", 51520],
      ["utuh", 51940, 1],
      ["tak", 52431],
      ["perlu", 52690],
      ["diingat-ingat.", 53230],
    ],
    art: (
      <>
        <Pop at={51940}>
          <Sun x={450} y={390} r={250} />
        </Pop>
        <Pop at={51109}>
          <Face x={450} y={390} r={200} />
        </Pop>
      </>
    ),
  },
];

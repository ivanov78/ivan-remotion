// Ilustrasi goresan untuk SuratNazaret. Kanvas tiap gambar 800 x 800.
// Semua waktu (`at`) adalah milidetik pada garis waktu video.
import React from "react";
import { Easing } from "remotion";
import { C } from "../theme";
import { Heart, Person } from "../shapes";
import { Gores, Muncul, prog, Pudar, Tulis, useMs, b } from "./alat";

const GARIS = { strokeLinecap: "round", strokeLinejoin: "round" } as const;
const tengah: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
};

const Halo: React.FC<{
  id: string;
  x: number;
  y: number;
  r: number;
  warna?: string;
  o?: number;
}> = ({ id, x, y, r, warna = C.yellow, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={warna} stopOpacity="0.75" />
        <stop offset="1" stopColor={warna} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

const Nyala: React.FC<{ x: number; y: number; s: number; at: number }> = ({
  x,
  y,
  s,
  at,
}) => {
  const ms = useMs();
  const on = prog(ms, at, 500);
  const f = 1 + 0.07 * Math.sin(ms / 85) + 0.04 * Math.sin(ms / 37);
  const g = 1 + 0.35 * Math.sin(ms / 230);
  return (
    <g opacity={on}>
      <Halo id={`hl${at}`} x={x} y={y} r={190 * s * g} o={0.9} />
      <g
        transform={`translate(${x} ${y}) rotate(${Math.sin(ms / 140) * 3}) scale(${s * f} ${s * (2 - f)})`}
      >
        <path
          d="M0 -62 Q38 -10 22 20 Q0 40 -22 20 Q-38 -10 0 -62Z"
          fill={C.yellow}
          stroke={C.ink}
          strokeWidth={6}
          {...GARIS}
        />
        <path d="M0 -22 Q16 6 8 20 Q0 28 -8 20 Q-16 6 0 -22Z" fill={C.marker} />
      </g>
    </g>
  );
};

const Orang: React.FC<{
  x: number;
  y: number;
  s: number;
  fill: string;
  mood?: "senyum" | "datar" | "sedih" | "diam";
  jalan?: boolean;
  rot?: number;
}> = ({ x, y, s, fill, mood = "senyum", jalan = false, rot = 0 }) => {
  const ms = useMs();
  const bob = jalan ? Math.abs(Math.sin(ms / 170)) * -10 * s : 0;
  const miring = jalan ? Math.sin(ms / 170) * 2.5 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot + miring})`}>
      <Person x={0} y={0} s={s} fill={fill} mood={mood} />
    </g>
  );
};

const Tanah: React.FC<{ y?: number }> = ({ y = 650 }) => (
  <Gores at={0} dur={1} d={`M20 ${y} H780`} w={6} stroke={C.muted} />
);

/* 1. Surat, bekal, lampu (0 - 11,2 dtk) */
export const Surat: React.FC = () => {
  const ms = useMs();
  const garisSurat = [0, 1, 2, 3, 4, 5].map((i) => (
    <Gores
      key={i}
      at={2200 + i * 480}
      dur={420}
      d={`M268 ${215 + i * 62} H${520 - (i % 3) * 46}`}
      w={7}
      stroke={C.muted}
    />
  ));
  const denyut = 1 + 0.06 * Math.sin(ms / 260);
  return (
    <>
      <Gores at={200} dur={700} d="M20 650 H780" w={6} stroke={C.muted} />
      <g transform="rotate(-5 400 380)">
        <Gores
          at={600}
          dur={1300}
          d="M240 140 H560 Q572 140 572 152 V608 Q572 620 560 620 H240 Q228 620 228 608 V152 Q228 140 240 140Z"
          fill={C.white}
        />
        <Gores at={900} dur={600} d="M205 118 H595 V158 H205Z" fill={C.oat} />
        <Gores at={1100} dur={600} d="M205 602 H595 V642 H205Z" fill={C.oat} />
        {garisSurat}
      </g>
      {/* lampu */}
      <g transform="translate(50 0)">
        <Muncul at={3300} dy={40}>
          <path
            d="M590 650 H700 L684 610 H606Z"
            fill={C.wood}
            stroke={C.ink}
            strokeWidth={7}
            {...GARIS}
          />
          <path
            d="M618 610 Q582 520 622 470 H668 Q708 520 672 610Z"
            fill={C.white}
            fillOpacity={0.55}
            stroke={C.ink}
            strokeWidth={7}
            {...GARIS}
          />
        </Muncul>
        <Nyala x={645} y={545} s={0.85} at={3600} />
      </g>
      {/* bekal */}
      <Muncul at={5300} dy={60}>
        <g transform="translate(130 650)">
          <path
            d="M-84 0 Q-100 -100 0 -124 Q100 -100 84 0Z"
            fill={C.wood}
            stroke={C.ink}
            strokeWidth={7}
            {...GARIS}
          />
          <path
            d="M-60 -34 Q0 -14 60 -34 M-44 -78 Q0 -60 44 -78"
            fill="none"
            stroke={C.ink}
            strokeWidth={5}
            {...GARIS}
          />
          <path
            d="M-26 -120 Q0 -170 26 -120 Q0 -100 -26 -120Z"
            fill={C.red}
            stroke={C.ink}
            strokeWidth={6}
            {...GARIS}
          />
        </g>
      </Muncul>
      {/* hati yang penuh */}
      <Muncul at={8600} dy={30}>
        <g style={{ ...tengah, scale: String(denyut) }}>
          <Heart x={130} y={410} s={0.95} />
        </g>
      </Muncul>
    </>
  );
};

/* 2. Kabar dari malaikat: cahaya turun ke rumah (11,2 - 16 dtk) */
export const Kabar: React.FC = () => {
  const ms = useMs();
  const jendela = prog(ms, 14800, 500);
  const sinar = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 170 + i * 58;
    return (
      <Gores
        key={i}
        at={11300 + i * 110}
        dur={650}
        d={`M640 110 L${x} 440`}
        w={9}
        stroke={C.yellow}
      />
    );
  });
  return (
    <>
      <Tanah />
      <Pudar at={11300} dur={700}>
        <Halo id="hk" x={640} y={110} r={210} />
      </Pudar>
      <Muncul at={11300}>
        <circle
          cx={640}
          cy={110}
          r={34}
          fill={C.marker}
          stroke={C.ink}
          strokeWidth={7}
        />
      </Muncul>
      {sinar}
      <Gores at={11600} dur={900} d="M250 470 H450 V650 H250Z" fill={C.white} />
      <Gores
        at={12100}
        dur={700}
        d="M222 484 L350 376 L478 484Z"
        fill={C.red}
      />
      <Gores at={12500} dur={400} d="M332 650 V572 H378 V650" fill={C.wood} />
      <rect
        x={398}
        y={512}
        width={36}
        height={36}
        fill={C.cream}
        opacity={1 - jendela}
        stroke="none"
      />
      <rect
        x={398}
        y={512}
        width={36}
        height={36}
        fill={C.yellow}
        opacity={jendela}
        stroke="none"
      />
      <Gores at={12800} dur={300} d="M398 512 H434 V548 H398Z" w={6} />
      <Muncul at={14900}>
        <Heart x={416} y={532} s={0.17} />
      </Muncul>
    </>
  );
};

/* 3. Jejak kaki berjalan (16 - 20 dtk) */
export const Kaki: React.FC = () => {
  const jejak = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    const sisi = i % 2 === 0 ? -1 : 1;
    const x = 150 + t * 500 + sisi * 20;
    const y = 640 - t * 440 + Math.sin(t * 5) * 40;
    return (
      <Muncul key={i} at={17000 + i * 300} dur={300}>
        <g transform={`translate(${x} ${y}) rotate(-32)`}>
          <ellipse
            cx={0}
            cy={8}
            rx={20}
            ry={32}
            fill={C.wood}
            stroke={C.ink}
            strokeWidth={6}
          />
          {[-12, 0, 12].map((dx) => (
            <circle
              key={dx}
              cx={dx}
              cy={-34 - Math.abs(dx) * 0.2}
              r={6.5}
              fill={C.wood}
              stroke={C.ink}
              strokeWidth={4}
            />
          ))}
        </g>
      </Muncul>
    );
  });
  return (
    <>
      <Gores
        at={16200}
        dur={2400}
        d="M120 700 Q330 620 440 420 T700 130"
        w={5}
        stroke={C.muted}
        opacity={0.5}
      />
      {jejak}
    </>
  );
};

/* 4. Tangan menangkup sebutir biji (20 - 26,5 dtk) */
export const Tangan: React.FC = () => {
  const ms = useMs();
  const denyut = 0.75 + 0.25 * Math.sin(ms / 340);
  const sinar = Array.from({ length: 9 }, (_, i) => {
    const a = (-80 + i * 20) * (Math.PI / 180);
    return (
      <Gores
        key={i}
        at={21300 + i * 70}
        dur={350}
        d={`M${400 + Math.sin(a) * 100} ${400 - Math.cos(a) * 100} L${400 + Math.sin(a) * 150} ${400 - Math.cos(a) * 150}`}
        w={7}
        stroke={C.yellow}
      />
    );
  });
  return (
    <>
      <Pudar at={21000} dur={800}>
        <Halo id="ht" x={400} y={420} r={240} o={denyut} />
      </Pudar>
      <Gores
        at={20000}
        dur={1000}
        d="M110 450 C100 600 230 710 400 710 L400 600 C300 598 220 540 200 430Z"
        fill={C.wood}
      />
      <Gores
        at={20300}
        dur={1000}
        d="M690 450 C700 600 570 710 400 710 L400 600 C500 598 580 540 600 430Z"
        fill={C.wood}
      />
      <Muncul at={20400} dy={-80}>
        <g transform="translate(400 470)">
          <ellipse
            cx={0}
            cy={0}
            rx={32}
            ry={54}
            fill={C.yellow}
            stroke={C.ink}
            strokeWidth={7}
          />
          <path d="M0 -40 V40" stroke={C.ink} strokeWidth={5} {...GARIS} />
        </g>
      </Muncul>
      {sinar}
      <Gores
        at={21100}
        dur={600}
        d="M150 520 Q200 580 280 600 M650 520 Q600 580 520 600"
        w={5}
      />
    </>
  );
};

/* 5. Biji masuk ke tanah, lalu bertunas (26,5 - 32 dtk) */
export const Benih: React.FC = () => {
  const ms = useMs();
  const jatuh = prog(ms, 26800, 1100, Easing.in(Easing.quad));
  const cincin = prog(ms, 30700, 900);
  return (
    <>
      <Gores
        at={26500}
        dur={900}
        d="M0 420 Q100 396 200 424 T400 420 T600 424 T800 414 V800 H0Z"
        fill={C.wood}
      />
      {[
        [120, 560],
        [640, 620],
        [260, 700],
        [560, 520],
      ].map(([x, y], i) => (
        <Pudar key={i} at={27300 + i * 150}>
          <ellipse
            cx={x}
            cy={y}
            rx={26}
            ry={16}
            fill={C.oat}
            stroke={C.ink}
            strokeWidth={5}
          />
        </Pudar>
      ))}
      <g
        transform={`translate(400 ${210 + 400 * jatuh})`}
        opacity={prog(ms, 26700, 200)}
      >
        <ellipse
          cx={0}
          cy={0}
          rx={22}
          ry={36}
          fill={C.oat}
          stroke={C.ink}
          strokeWidth={6}
        />
        <path d="M0 -26 V26" stroke={C.ink} strokeWidth={4} {...GARIS} />
      </g>
      {/* tunas */}
      <Gores at={30700} dur={900} d="M400 580 C400 500 392 420 400 330" w={9} />
      <Muncul at={31400} dur={500}>
        <path
          d="M400 440 Q326 424 296 360 Q372 356 400 420Z"
          fill={C.yellow}
          stroke={C.ink}
          strokeWidth={6}
          {...GARIS}
        />
      </Muncul>
      <Muncul at={31550} dur={500}>
        <path
          d="M400 400 Q474 384 504 320 Q428 316 400 380Z"
          fill={C.marker}
          stroke={C.ink}
          strokeWidth={6}
          {...GARIS}
        />
      </Muncul>
      <circle
        cx={400}
        cy={560}
        r={20 + 220 * cincin}
        fill="none"
        stroke={C.yellow}
        strokeWidth={10}
        opacity={cincin > 0 ? 1 - cincin : 0}
      />
    </>
  );
};

/* 6. Lampu minyak menyala sepanjang malam (32 - 38 dtk) */
export const Lampu: React.FC = () => {
  const ms = useMs();
  const bintang = [
    [170, 110],
    [300, 80],
    [560, 130],
    [640, 70],
    [460, 220],
    [200, 250],
  ];
  const bara = Array.from({ length: 6 }, (_, i) => {
    const naik = ((ms / 11 + i * 55) % 330) / 330;
    return (
      <circle
        key={i}
        cx={400 + Math.sin(i * 2.1 + ms / 650) * 44 + (i - 3) * 8}
        cy={500 - naik * 300}
        r={5 - naik * 3}
        fill={C.yellow}
        opacity={prog(ms, 33200, 500) * (1 - naik)}
      />
    );
  });
  return (
    <>
      <Gores at={32000} dur={800} d="M90 40 H710 V480 H90Z" fill={C.ink} />
      <Pudar at={32700}>
        <path d="M400 40 V480 M90 260 H710" stroke={C.wood} strokeWidth={9} />
      </Pudar>
      {bintang.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={7 + 3 * Math.sin(ms / 300 + i * 1.7)}
          fill={C.marker}
          opacity={prog(ms, 32400 + i * 150, 400)}
        />
      ))}
      <Muncul at={32500}>
        <path
          d="M600 130 A58 58 0 1 0 650 220 A44 44 0 1 1 600 130Z"
          fill={C.marker}
        />
      </Muncul>
      <Tanah y={700} />
      <g transform="translate(400 700) scale(1.35)">
        <Muncul at={32700} dy={50}>
          <path
            d="M-90 0 H90 L72 -52 H-72Z"
            fill={C.wood}
            stroke={C.ink}
            strokeWidth={6}
            {...GARIS}
          />
          <path
            d="M-52 -52 Q-96 -150 -44 -212 H44 Q96 -150 52 -52Z"
            fill={C.white}
            fillOpacity={0.5}
            stroke={C.ink}
            strokeWidth={6}
            {...GARIS}
          />
        </Muncul>
      </g>
      <Nyala x={400} y={540} s={1.1} at={33000} />
      {bara}
      {/* tanda tanya: tidak mengerti semuanya */}
      {[
        { x: 120, y: 90, m: 35800 },
        { x: 470, y: 70, m: 36250 },
        { x: 285, y: 250, m: 36700 },
      ].map((q) => (
        <foreignObject key={q.m} x={q.x} y={q.y} width={160} height={170}>
          <div style={{ color: "#F3EADA" }}>
            <Tulis
              seg={[b("?", "#F3EADA")]}
              mulai={q.m}
              durasi={500}
              ukuran={130}
            />
          </div>
        </foreignObject>
      ))}
    </>
  );
};

/* 7. "Ya." Riak yang menjalar dari satu keputusan (38 - 44 dtk) */
export const Ya: React.FC = () => {
  const ms = useMs();
  const napas = 1 + 0.03 * Math.sin(ms / 420);
  const lingkar = (r: number) =>
    `M${400 - r} 400 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  return (
    <>
      <Pudar at={38200}>
        <Halo id="hy" x={400} y={400} r={330} o={prog(ms, 40000, 900)} />
      </Pudar>
      <Muncul at={39100}>
        <circle
          cx={400}
          cy={400}
          r={16}
          fill={C.red}
          stroke={C.ink}
          strokeWidth={6}
        />
      </Muncul>
      <g style={{ ...tengah, scale: String(napas) }}>
        {[70, 130, 200, 280, 360].map((r, i) => (
          <Gores
            key={r}
            at={40000 + i * 230}
            dur={900}
            d={lingkar(r)}
            w={i % 2 === 0 ? 8 : 6}
            stroke={i % 2 === 0 ? C.ink : C.yellow}
            fill={i === 0 ? C.marker : undefined}
          />
        ))}
      </g>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * 45 + ms / 90) * (Math.PI / 180);
        return (
          <circle
            key={i}
            cx={400 + Math.cos(a) * 300}
            cy={400 + Math.sin(a) * 300}
            r={9}
            fill={C.yellow}
            stroke={C.ink}
            strokeWidth={4}
            opacity={prog(ms, 41000 + i * 120, 400)}
          />
        );
      })}
    </>
  );
};

/* 8. Matahari terbit di atas bukit: gembira selagi menunggu (44 - 49 dtk) */
export const Mentari: React.FC = () => {
  const ms = useMs();
  const naik = prog(ms, 44300, 2600, Easing.inOut(Easing.cubic));
  const sinar = prog(ms, 45600, 800);
  return (
    <>
      <g transform={`translate(400 ${560 - 330 * naik})`}>
        <g opacity={sinar} transform={`rotate(${ms / 60})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M0 -165 V-225"
              transform={`rotate(${i * 30})`}
              stroke={C.yellow}
              strokeWidth={11}
              {...GARIS}
            />
          ))}
        </g>
        <circle r={125} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
        <circle r={82} fill={C.marker} />
      </g>
      <Gores
        at={44200}
        dur={1000}
        d="M0 610 Q200 480 420 548 T800 520 V800 H0Z"
        fill={C.oat}
      />
      <Gores
        at={44700}
        dur={900}
        d="M0 700 Q240 610 480 690 T800 650"
        w={5}
        stroke={C.muted}
      />
      {[
        { x: 600, y: 230, m: 46800 },
        { x: 680, y: 290, m: 47000 },
      ].map((a) => (
        <Muncul key={a.m} at={a.m}>
          <path
            d={`M${a.x - 30} ${a.y} Q${a.x - 14} ${a.y - 22} ${a.x} ${a.y} Q${a.x + 14} ${a.y - 22} ${a.x + 30} ${a.y}`}
            fill="none"
            stroke={C.ink}
            strokeWidth={6}
            {...GARIS}
          />
        </Muncul>
      ))}
    </>
  );
};

/* 9. Tempayan terasa ringan (49 - 52 dtk) */
export const Tempayan: React.FC = () => {
  const ms = useMs();
  const naik = prog(ms, 51000, 900, Easing.inOut(Easing.cubic));
  const goyang = Math.sin(ms / 140) * 4 * naik;
  const jy = 420 - 90 * naik;
  return (
    <>
      <Tanah />
      <Gores at={49400} dur={900} d="M230 520 V650 H570 V520" fill={C.oat} />
      <Gores
        at={49600}
        dur={700}
        d="M230 520 A170 38 0 0 1 570 520 A170 38 0 0 1 230 520Z"
        fill={C.wood}
      />
      <Pudar at={49900}>
        <path
          d="M250 560 H550 M250 600 H550 M320 520 V560 M450 560 V600 M360 600 V650"
          stroke={C.ink}
          strokeWidth={4}
          fill="none"
          {...GARIS}
          opacity={0.7}
        />
      </Pudar>
      <Gores
        at={49500}
        dur={700}
        d="M250 520 V270 M550 520 V270 M236 270 H564"
        w={11}
        stroke={C.wood}
      />
      <Gores at={49800} dur={500} d={`M400 270 V${jy - 40}`} w={5} />
      <g transform={`translate(${400 + goyang} ${jy}) rotate(${goyang})`}>
        <Muncul at={49300} dy={-40}>
          <path
            d="M-52 -40 Q-74 24 -50 84 Q0 112 50 84 Q74 24 52 -40 Q44 -62 30 -62 H-30 Q-44 -62 -52 -40Z"
            fill={C.red}
            stroke={C.ink}
            strokeWidth={7}
            {...GARIS}
          />
          <path
            d="M-46 -4 Q0 14 46 -4"
            fill="none"
            stroke={C.marker}
            strokeWidth={6}
            {...GARIS}
          />
        </Muncul>
      </g>
      {[0, 1, 2].map((i) => (
        <Gores
          key={i}
          at={51000 + i * 120}
          dur={500}
          d={`M${250 - i * 22} ${360 + i * 38} q40 -18 80 0 t70 0`}
          w={5}
          stroke={C.yellow}
        />
      ))}
    </>
  );
};

const Nada: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const ms = useMs();
  const mengambang = Math.sin(ms / 400 + x) * 8;
  return (
    <g transform={`translate(0 ${mengambang})`}>
      <Muncul at={at}>
        <ellipse
          cx={x}
          cy={y}
          rx={20}
          ry={14}
          transform={`rotate(-20 ${x} ${y})`}
          fill={C.ink}
        />
        <path
          d={`M${x + 17} ${y - 6} V${y - 84} q34 10 30 44`}
          fill="none"
          stroke={C.ink}
          strokeWidth={7}
          {...GARIS}
        />
      </Muncul>
    </g>
  );
};

/* 10. Lagu tumbuh dari dada (52 - 55 dtk) */
export const Lagu: React.FC = () => {
  const ms = useMs();
  const detak = 1 + 0.07 * Math.sin(ms / 190);
  return (
    <>
      <Pudar at={52200}>
        <Halo id="hl2" x={300} y={450} r={260} o={0.7} />
      </Pudar>
      {[0, 1, 2, 3, 4].map((i) => (
        <Gores
          key={i}
          at={52500 + i * 100}
          dur={900}
          d={`M400 ${290 + i * 26} Q540 ${268 + i * 26} 640 ${296 + i * 26} T790 ${290 + i * 26}`}
          w={4}
          stroke={C.muted}
        />
      ))}
      <Muncul at={52200}>
        <g style={{ ...tengah, scale: String(detak) }}>
          <Heart x={290} y={470} s={2.1} />
        </g>
      </Muncul>
      <Nada x={470} y={400} at={52700} />
      <Nada x={580} y={360} at={53250} />
      <Nada x={690} y={410} at={53800} />
    </>
  );
};

/* 11. Hati yang bersinar: Magnificat (55 - 59 dtk) */
export const HatiSinar: React.FC = () => {
  const ms = useMs();
  const detak = 1 + 0.06 * Math.sin(ms / 230);
  const ledak = prog(ms, 57550, 900);
  return (
    <>
      <Pudar at={55100} dur={900}>
        <Halo id="hh" x={400} y={400} r={300} />
      </Pudar>
      <g transform={`rotate(${ms / 120} 400 400)`}>
        {Array.from({ length: 14 }, (_, i) => (
          <Gores
            key={i}
            at={55200 + i * 70}
            dur={450}
            d={`M400 ${400 - 210} V${400 - 285}`}
            w={11}
            stroke={C.yellow}
            opacity={1}
          />
        )).map((el, i) => (
          <g key={i} transform={`rotate(${i * (360 / 14)} 400 400)`}>
            {el}
          </g>
        ))}
      </g>
      <g style={{ ...tengah, scale: String(detak) }}>
        <Muncul at={55100}>
          <Heart x={400} y={430} s={2.5} />
        </Muncul>
      </g>
      <circle
        cx={400}
        cy={400}
        r={150 + 260 * ledak}
        fill="none"
        stroke={C.yellow}
        strokeWidth={12}
        opacity={ledak > 0 ? 1 - ledak : 0}
      />
    </>
  );
};

/* 12. Penantian yang berat bila dipikul sendiri (59 - 64 dtk) */
export const Beban: React.FC = () => {
  const ms = useMs();
  const tekan = Math.sin(ms / 420) * 3;
  return (
    <>
      <Tanah y={680} />
      {[0, 1, 2].map((i) => (
        <Gores
          key={i}
          at={60400 + i * 220}
          dur={380}
          d={`M${255 + i * 80} ${110} V${200}`}
          w={7}
          stroke={C.muted}
        />
      ))}
      <Muncul at={59400} dy={-120}>
        <g transform={`translate(330 ${300 + tekan})`}>
          <path
            d="M-130 20 L-84 -66 L10 -96 L104 -58 L136 14 L66 44 L-66 44Z"
            fill={C.oat}
            stroke={C.ink}
            strokeWidth={8}
            {...GARIS}
          />
          <path
            d="M-40 -30 L-6 -10 M40 -40 L28 -6"
            stroke={C.muted}
            strokeWidth={5}
            fill="none"
            {...GARIS}
          />
        </g>
      </Muncul>
      <Muncul at={59200}>
        <Orang x={330} y={680} s={1.15} fill={C.red} mood="sedih" rot={-5} />
      </Muncul>
      {[0, 1].map((i) => (
        <Muncul key={i} at={61700 + i * 500}>
          <path
            d={`M${430 + i * 30} ${455 + i * 40} q-12 26 0 34 q14 -8 0 -34Z`}
            fill={C.marker}
            stroke={C.ink}
            strokeWidth={4}
          />
        </Muncul>
      ))}
    </>
  );
};

/* 13. Memilih berjalan di jalan menuju Elisabet (64 - 68 dtk) */
export const Jalan: React.FC = () => {
  const ms = useMs();
  const p = prog(ms, 65100, 2900, Easing.inOut(Easing.cubic));
  const x = 270 + (390 - 270) * p;
  const y = 700 - 200 * p;
  const s = 1 - 0.55 * p;
  return (
    <>
      <Gores
        at={64100}
        dur={1100}
        d="M80 720 L110 700 Q340 480 384 300 L416 300 Q460 480 690 700 L720 720Z"
        fill={C.oat}
      />
      <Gores
        at={64300}
        dur={1200}
        d="M110 700 Q340 480 384 300 M690 700 Q460 480 416 300"
        w={7}
      />
      <Pudar at={65000}>
        <path
          d="M400 690 Q398 500 400 320"
          fill="none"
          stroke={C.yellow}
          strokeWidth={9}
          strokeDasharray="30 26"
          {...GARIS}
        />
      </Pudar>
      <Muncul at={66900}>
        <g transform="translate(400 300)">
          <path
            d="M-34 0 V-44 H34 V0Z"
            fill={C.white}
            stroke={C.ink}
            strokeWidth={5}
            {...GARIS}
          />
          <path
            d="M-42 -42 L0 -80 L42 -42Z"
            fill={C.red}
            stroke={C.ink}
            strokeWidth={5}
            {...GARIS}
          />
        </g>
      </Muncul>
      <Pudar at={64400}>
        <ellipse
          cx={130}
          cy={690}
          rx={50}
          ry={28}
          fill={C.oat}
          stroke={C.ink}
          strokeWidth={6}
          opacity={0.6}
        />
      </Pudar>
      <Orang x={x} y={y} s={s * 1.05} fill={C.red} mood="senyum" jalan />
    </>
  );
};

/* 14. Berjalan berdua (68 - 73 dtk) */
export const Berdua: React.FC = () => {
  const ms = useMs();
  const datang = prog(ms, 70200, 1400, Easing.inOut(Easing.cubic));
  const hati = prog(ms, 71600, 500);
  return (
    <>
      <Tanah y={690} />
      <Gores
        at={68100}
        dur={1200}
        d="M0 690 Q200 620 420 680 T800 650"
        w={5}
        stroke={C.muted}
      />
      <Orang x={300} y={690} s={1.05} fill={C.red} mood="senyum" jalan />
      <g opacity={datang}>
        <Orang
          x={480 + (1 - datang) * 300}
          y={690}
          s={1.0}
          fill={C.yellow}
          mood="senyum"
          jalan
        />
      </g>
      <Muncul at={71600}>
        <Heart x={390} y={300 - 30 * hati} s={0.7} />
      </Muncul>
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={330 + i * 60}
          cy={300 - ((ms / 14 + i * 90) % 220)}
          r={7}
          fill={C.marker}
          stroke={C.ink}
          strokeWidth={3}
          opacity={hati * 0.9}
        />
      ))}
    </>
  );
};

/* 15. Di ambang pintu rumah Elisabet (73 - akhir) */
export const Pintu: React.FC = () => {
  const ms = useMs();
  const tiba = prog(ms, 73500, 4500, Easing.inOut(Easing.cubic));
  const terang = prog(ms, 75700, 1200);
  const kerlip = 1 + 0.05 * Math.sin(ms / 300);
  return (
    <>
      <Tanah y={680} />
      <Gores
        at={73100}
        dur={1000}
        d="M170 290 H630 V680 H170Z"
        fill={C.white}
      />
      <Gores
        at={73600}
        dur={800}
        d="M130 296 L400 130 L670 296Z"
        fill={C.red}
      />
      <Pudar at={74300}>
        <rect
          x={200}
          y={360}
          width={70}
          height={70}
          fill={C.cream}
          stroke={C.ink}
          strokeWidth={6}
        />
        <rect
          x={530}
          y={360}
          width={70}
          height={70}
          fill={C.cream}
          stroke={C.ink}
          strokeWidth={6}
        />
      </Pudar>
      <Halo id="hp" x={400} y={560} r={330 * kerlip} o={terang} />
      <Gores
        at={74100}
        dur={800}
        d="M335 680 V500 Q335 430 400 430 Q465 430 465 500 V680Z"
        fill={C.cream}
      />
      <path
        d="M345 680 V500 Q345 440 400 440 Q455 440 455 500 V680Z"
        fill={C.yellow}
        opacity={terang * 0.95}
      />
      <Muncul at={76800} dy={30}>
        <Orang x={400} y={680} s={0.62} fill={C.marker} mood="senyum" />
      </Muncul>
      <g
        transform={`translate(${-40 + 240 * tiba} 0)`}
        opacity={prog(ms, 73300, 400)}
      >
        <Orang
          x={0}
          y={690}
          s={0.95}
          fill={C.red}
          mood="senyum"
          jalan={tiba < 1}
        />
      </g>
      <Pudar at={78000} dur={900}>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={i}
            cx={280 + i * 60}
            cy={250 - ((ms / 16 + i * 70) % 160)}
            r={7}
            fill={C.yellow}
            stroke={C.ink}
            strokeWidth={3}
          />
        ))}
      </Pudar>
    </>
  );
};

export const SENI: {
  dari: number;
  ke: number;
  node: React.FC;
}[] = [
  { dari: 0, ke: 11200, node: Surat },
  { dari: 11200, ke: 16000, node: Kabar },
  { dari: 16000, ke: 20000, node: Kaki },
  { dari: 20000, ke: 26500, node: Tangan },
  { dari: 26500, ke: 32000, node: Benih },
  { dari: 32000, ke: 38000, node: Lampu },
  { dari: 38000, ke: 44000, node: Ya },
  { dari: 44000, ke: 49000, node: Mentari },
  { dari: 49000, ke: 52000, node: Tempayan },
  { dari: 52000, ke: 55000, node: Lagu },
  { dari: 55000, ke: 59000, node: HatiSinar },
  { dari: 59000, ke: 64000, node: Beban },
  { dari: 64000, ke: 68000, node: Jalan },
  { dari: 68000, ke: 73000, node: Berdua },
  { dari: 73000, ke: 84500, node: Pintu },
];

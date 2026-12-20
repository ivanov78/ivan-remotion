import { useLocalMs } from "../motion/time";
import {
  tokoh,
  type IdTokoh,
  type Sudut,
  type Emosi,
  type Busana,
} from "./identitas";
const ink = "#2b1d2c",
  ivory = "#fff0d4";
export type PilihanTokoh = {
  id: IdTokoh;
  sudut?: Sudut;
  emosi?: Emosi;
  busana?: Busana;
  hidup?: boolean;
  faseMs?: number;
  tatapan?: number;
};
type Face = Required<Pick<PilihanTokoh, "id" | "emosi" | "tatapan">> & {
  profil: boolean;
  serong: boolean;
  balik: boolean;
  blink: number;
};
function Wajah({ id, emosi, profil, serong, balik, blink, tatapan }: Face) {
  const { kulit, rambut, aksen } = tokoh[id];
  const tua = id === "rosa" || id === "petrus",
    kacamata = id === "petrus",
    cepol = id === "lina",
    panjang = id === "ella",
    janggut = id === "yohan";
  const dx = profil ? 59 : serong ? 23 : 0;
  const eyeX = profil ? [55] : serong ? [-15, 61] : [-41, 41];
  const doa = emosi === "berdoa",
    sedih = emosi === "sedih",
    kaget = emosi === "terkejut",
    riang = emosi === "gembira";
  const smile = sedih
    ? -14
    : riang
      ? 26
      : emosi === "senyum"
        ? 20
        : doa
          ? 6
          : 2;
  const hair = profil
    ? "M-97 47Q-131 -58 -63 -110Q31 -153 95 -77Q82 -43 17 -49Q10 3 -16 19L-21 86Q-80 99 -97 47Z"
    : "M-100 45Q-148 -101 -29 -132Q76 -154 105 -64Q70 -33 11 -66Q-20 -30 -76 -20L-87 45Z";
  return (
    <g>
      {panjang && (
        <path
          d={
            balik
              ? "M-108 -28Q-95 -147 2 -143Q112 -131 107 -3L129 164Q27 213 -132 161Z"
              : profil
                ? "M-109 -24Q-45 -168 47 -105L-37 107L-64 185L-128 133Z"
                : "M-108 -28Q-95 -147 2 -143Q112 -131 107 -3L129 164L71 183L55 72H-52L-75 177L-134 150Z"
          }
          fill={rambut}
        />
      )}
      {cepol &&
        (profil ? [-88] : [-91, 91]).map((x) => (
          <g key={x}>
            <circle cx={x} cy="-89" r="47" fill={rambut} />
          </g>
        ))}
      {id === "rosa" && (
        <circle
          cx={profil ? -98 : serong ? -64 : 0}
          cy="-96"
          r="61"
          fill={rambut}
        />
      )}
      <ellipse rx="109" ry="124" cy="-12" fill={rambut} />
      {!balik && (
        <>
          {!profil && <circle cx="95" cy="20" r="21" fill={kulit} />}
          <path
            d={
              profil
                ? "M-88 -42Q-43 -122 42 -97Q91 -80 90 -2L108 26L89 33Q81 115 13 108Q-84 98 -88 -42"
                : "M-97 -33Q-98 -112 0 -112Q98 -112 98 -32V19Q97 89 6 113Q-96 98 -97 15Z"
            }
            fill={kulit}
          />
          <path
            d="M-90 -14Q-59 72 8 111Q-85 105 -95 25Z"
            fill={ink}
            opacity=".13"
          />
          <path d={hair} fill={rambut} />
          {janggut && (
            <path
              fill={rambut}
              d={
                profil
                  ? "M-17 17Q9 91 52 59L86 54Q89 120 16 122Q-22 99 -17 17"
                  : "M-94 0Q-63 80 0 56Q72 75 95 2Q96 110 8 127Q-91 113 -94 0"
              }
            />
          )}
          <g transform={`translate(${profil ? -21 : -92} 22)`}>
            <circle r="20" fill={kulit} />
            <path
              d="M-10 0Q0 -12 8 5"
              stroke={ink}
              opacity=".38"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {(id === "rosa" || panjang) && (
              <circle cy="21" r="8" fill={aksen} />
            )}
          </g>
          {eyeX.map((x, i) => {
            const narrow = serong && i === 1 ? 0.76 : 1;
            const shut = doa || riang;
            return (
              <g key={x} transform={`translate(${x} 5) scale(${narrow} 1)`}>
                <path
                  d="M-18 -25Q-2 -33 17 -24"
                  stroke={tua ? rambut : ink}
                  strokeWidth={id === "niko" ? 10 : 7}
                  strokeLinecap="round"
                  fill="none"
                  transform={`translate(0 ${kaget ? -9 : 0}) rotate(${(i ? 1 : -1) * (sedih ? 23 : 3)})`}
                />
                {!shut && (
                  <g transform={`scale(1 ${1 - blink})`}>
                    <ellipse rx="16" ry={kaget ? 18 : 13} fill={ivory} />
                    <g
                      transform={`translate(${(profil ? 5 : serong ? 3 : 0) + tatapan * 3} 0)`}
                    >
                      <ellipse rx="9" ry="12" fill={ink} />
                      <circle cx="3" cy="-4" r="3.4" fill="white" />
                    </g>
                  </g>
                )}
                <path
                  d={riang ? "M-15 1Q0 -14 15 1" : "M-15 1Q0 13 15 1"}
                  stroke={ink}
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity={shut ? 1 : blink}
                />
                {tua && (
                  <path
                    d="M-13 20Q0 26 13 20"
                    stroke={ink}
                    strokeWidth="3"
                    opacity=".33"
                    fill="none"
                  />
                )}
                {kacamata && (
                  <circle r="29" stroke={ink} strokeWidth="5" fill="none" />
                )}
              </g>
            );
          })}
          {kacamata && (
            <path
              d={
                profil
                  ? "M-22 12L26 3"
                  : serong
                    ? "M13 6Q25 0 39 6"
                    : "M-12 6Q0 0 12 6"
              }
              fill="none"
              stroke={ink}
              strokeWidth="5"
            />
          )}
          {!profil && (
            <path
              d={`M${dx} 14l8 19 -13 3`}
              fill="none"
              stroke={ink}
              strokeLinejoin="round"
              opacity=".4"
              strokeWidth="5"
            />
          )}
          <g transform={`translate(${dx} 64) scale(${profil ? 0.66 : 1} 1)`}>
            {kaget ? (
              <ellipse rx="10" ry="13" fill={ink} />
            ) : (
              <path
                d={`M-24 0Q0 ${smile} 24 0Q0 ${smile + (riang ? 20 : 0)} -24 0`}
                stroke={janggut ? ivory : ink}
                fill={ink}
                strokeLinecap="round"
                strokeWidth="5"
              />
            )}
            {kacamata && (
              <path
                d="M0 -19Q28 -25 41 1Q9 -2 0 -7Q-12 -2 -40 1Q-29 -24 0 -19"
                fill={rambut}
              />
            )}
          </g>
        </>
      )}
      {balik && <ellipse cy="-4" rx="110" ry="123" fill={rambut} />}
      {cepol &&
        (profil ? [-94] : [-91, 91]).map((x) => (
          <path
            key={x}
            transform={`translate(${x} -70)`}
            d="M-22 -13L0 -4L22 -13V13L0 4L-22 13Z"
            fill={aksen}
          />
        ))}
      {id === "niko" &&
        Array.from({ length: 8 }, (_, k) => (
          <circle
            key={k}
            cx={Math.cos(k * 0.43) * 82}
            cy={-49 - 64 * Math.sin(k * 0.43)}
            r={29 + (k % 3) * 3}
            fill={rambut}
          />
        ))}
      {panjang && (
        <path
          d="M-107 -30Q-62 -156 88 -84"
          fill="none"
          stroke={aksen}
          strokeWidth="12"
          strokeLinecap="round"
        />
      )}
      {id === "rosa" && (
        <path
          d={
            balik
              ? "M-65 -75Q0 -120 65 -75M-62 -49Q0 -90 65 -49"
              : "M-88 -31Q-40 -52 -10 -98M-77 -66Q-42 -81 -31 -109"
          }
          stroke="#d6bfad"
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {janggut && (
        <path
          d="M-75 -73Q-34 -126 45 -104"
          stroke="#604052"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
function Tubuh({
  id,
  baju,
  profil,
  serong,
  balik,
}: {
  id: IdTokoh;
  baju: Busana;
  profil: boolean;
  serong: boolean;
  balik: boolean;
}) {
  const { kulit, warna, aksen } = tokoh[id];
  const robe = baju === "jubah",
    formal = baju === "resmi",
    weave = baju === "tenun";
  const tengah = profil ? 38 : serong ? 17 : 0;
  const arm = (s: number) => (
    <g transform={`translate(${s} 205)`}>
      <path
        d="M0 0V196"
        fill="none"
        stroke={warna}
        strokeWidth="61"
        strokeLinecap="round"
      />
      <path d="M0 160V199" stroke={ink} strokeWidth="60" opacity=".16" />
      <path d="M-28 184H28" stroke={aksen} strokeWidth="7" />
      <rect x="-22" y="202" width="44" height="63" rx="22" fill={kulit} />
      <path d="M13 214v22" stroke={ink} opacity=".22" strokeWidth="4" />
    </g>
  );
  return (
    <g transform={`scale(${profil ? 0.76 : serong ? 0.94 : 1} 1)`}>
      {[-1, 1].map((i) => (
        <g key={i} transform={`translate(${i * (profil ? 27 : 51)} 0)`}>
          <path
            d="M0 380V613"
            stroke={i > 0 ? "#403448" : "#312a3d"}
            strokeWidth="81"
          />
          <path
            d="M-41 606H41Q46 616 64 618Q75 623 74 640H-41Z"
            fill={ink}
            transform={i < 0 && !profil && !serong ? "scale(-1 1)" : undefined}
          />
        </g>
      ))}
      <rect
        x={profil ? -20 : -34}
        y="60"
        width={profil ? 78 : 68}
        height="116"
        rx="28"
        fill={kulit}
      />
      {!profil && arm(108)}
      <path
        d={
          robe
            ? "M-149 597L-111 192Q-93 130 0 130Q98 133 112 192L154 597Z"
            : "M-111 400V206Q-110 132 0 132Q111 132 111 206V400Z"
        }
        fill={warna}
      />
      <path
        d={
          robe
            ? "M-135 589L-69 222L-57 592ZM70 593L34 272L118 593Z"
            : "M-106 393L-88 205L-66 396Z"
        }
        fill={ink}
        opacity=".18"
      />
      <path
        d={robe ? "M-145 571H146" : "M-107 378H107"}
        stroke={aksen}
        strokeWidth="7"
      />
      {!balik && (
        <g transform={`translate(${tengah} 0) scale(${profil ? 0.54 : 1} 1)`}>
          <rect x="-35" y="123" width="70" height="63" rx="30" fill={kulit} />
          {formal ? (
            <>
              <path d="M-60 140L0 183L60 140L0 322Z" fill={ivory} />
              <path
                d="M-20 181L0 171L20 181L8 200L17 267L0 311L-17 267L-8 200Z"
                fill={aksen}
              />
            </>
          ) : (
            <path
              d="M-51 143Q0 245 51 143"
              stroke={aksen}
              strokeWidth="9"
              fill="none"
            />
          )}
          {baju === "harian" &&
            [226, 263, 300].map((y) => (
              <circle key={y} cy={y} r="5" fill={ivory} />
            ))}
        </g>
      )}
      {arm(profil ? -29 : -108)}
      {(weave || robe) && (
        <g transform={`translate(${profil ? -51 : -103} 152) rotate(4)`}>
          <rect
            width="68"
            height={robe ? 367 : 294}
            fill={robe ? ivory : "#742438"}
          />
          <path d="M6 0V294M62 0V294" stroke={aksen} strokeWidth="4" />
          {weave &&
            [30, 87, 144, 201, 258].map((y) => (
              <path
                key={y}
                transform={`translate(34 ${y})`}
                d="M0 -24L20 0L0 24L-20 0ZM0 -8L7 0L0 8L-7 0Z"
                fill={aksen}
                fillRule="evenodd"
              />
            ))}
        </g>
      )}
    </g>
  );
}
export function Tokoh({
  id,
  sudut = "depan",
  emosi = "tenang",
  busana,
  hidup = true,
  faseMs = 0,
  tatapan = 0,
}: PilihanTokoh) {
  const t = useLocalMs() + faseMs;
  const p = tokoh[id],
    profil = sudut === "kanan" || sudut === "kiri",
    balik = sudut === "belakang",
    serong = sudut.startsWith("serong");
  const blink = hidup
    ? Math.max(0, 1 - Math.abs((((t % 3500) + 3500) % 3500) - 1460) / 112)
    : 0;
  const breath = hidup ? 3 * Math.sin(t / 630) : 0;
  const h = p.tinggi + breath;
  return (
    <g
      transform={`translate(0 ${-h}) scale(${sudut.endsWith("kiri") ? -1 : 1} 1)`}
    >
      <g transform={`scale(${0.76 + h / 2700} ${h / 640})`}>
        <Tubuh id={id} baju={busana ?? p.baju} {...{ profil, serong, balik }} />
      </g>
      <g
        transform={`scale(${p.kepala}) rotate(${emosi === "berdoa" ? (profil || serong ? 12 : 4) : 0})`}
      >
        <Wajah
          {...{ id, profil, serong, balik, emosi, blink }}
          tatapan={Math.max(-1, Math.min(1, tatapan))}
        />
      </g>
    </g>
  );
}
export function Potret(props: PilihanTokoh) {
  return (
    <svg
      viewBox={`-180 ${-tokoh[props.id].tinggi - 176} 360 420`}
      width="100%"
      height="100%"
      overflow="hidden"
    >
      <Tokoh {...props} />
    </svg>
  );
}

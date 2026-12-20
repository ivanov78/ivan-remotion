import fs from "node:fs";
import { execFileSync } from "node:child_process";
const root = "public/audio-v1/",
  R = 48000,
  pi = Math.PI;
for (const dir of [root + "musik", root + "sfx", "out/audio-v1"])
  fs.mkdirSync(dir, { recursive: true });
let seed = 344;
const noise = () =>
  2 * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) - 1;
const cache = new Map();
function wave(n, type, d) {
  const key = [n, type, d].join(":");
  if (cache.has(key)) return cache.get(key);
  const w = 2 * pi * 440 * 2 ** ((n - 69) / 12),
    v = new Float32Array(Math.round(d * R));
  const part = [
    [1, 0.33, 0.16, 0.055, 0.036, 0.017],
    [1, 0.48, 0.24, 0.16, 0.11, 0.05, 0.04],
    [1, 0.38, 0.115],
    [1, 0.24, 0.09, 0.04],
    [1, 0.095, 0.03],
  ][type];
  for (let j = 0; j < part.length; j++) {
    const h = j + 1,
      f = w * h * (type < 2 ? 1 + 0.00013 * h * h : 1);
    const decay = Math.exp(
      (-(type === 1 ? 1.18 : 0.72) * (1 + 0.39 * j) * (w / 2073) ** 0.27) / R,
    );
    let env = part[j];
    for (let i = 0; i < v.length; i++) {
      const t = i / R;
      if (type < 2) {
        v[i] +=
          env * (0.64 * Math.sin(f * t) + 0.36 * Math.sin(f * 1.0017 * t));
        env *= decay;
      } else
        v[i] +=
          part[j] *
          Math.sin(f * t + (type === 3 ? 0.12 * Math.sin(29 * t) : 0)) *
          (0.66 + 0.34 * Math.cos(f * 0.0024 * t));
    }
  }
  for (let i = 0; i < v.length; i++)
    v[i] *=
      type < 2
        ? (1 - Math.exp((-i / R) * (type ? 330 : 135))) *
          Math.min(1, (v.length - i) / 4800)
        : Math.sin((pi * i) / v.length) ** (type === 3 ? 0.74 : 1.4);
  cache.set(key, v);
  return v;
}
function mix(sec) {
  const a = new Float32Array(Math.round(sec * R) * 2);
  function add(start, pan, gain, data) {
    const k = Math.round(start * R) * 2,
      l = gain * Math.sqrt(1 - pan),
      r = gain * Math.sqrt(1 + pan);
    for (let i = 0; i < data.length && k + 2 * i < a.length; i++) {
      a[k + i * 2] += l * data[i];
      a[k + i * 2 + 1] += r * data[i];
    }
  }
  function save(name, wet = 0.14, music = false) {
    for (const dt of [0.0391, 0.0613, 0.0897, 0.1137, 0.1419, 0.1711]) {
      const len = Math.round(dt * R) * 2,
        line = new Float32Array(len);
      let l = 0,
        r = 0;
      for (let i = 0, k = 0; i < a.length; i += 2, k = (k + 2) % len) {
        const x = line[k],
          y = line[k + 1];
        l = 0.48 * x + 0.52 * l;
        r = 0.48 * y + 0.52 * r;
        line[k] = a[i + 1] + 0.65 * l;
        line[k + 1] = a[i] + 0.65 * r;
        a[i] += wet * 0.6 * x;
        a[i + 1] += wet * 0.6 * y;
      }
    }
    let peak = 0.000001;
    for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i]));
    for (let i = 0; i < a.length; i++)
      a[i] *=
        ((music ? 0.58 : 0.38) / peak) *
        Math.min(1, i / 350, (a.length - i) / (R * (music ? 5 : 0.18)));
    const dest =
      root + (music ? "musik/" : "sfx/") + name + (music ? ".mp3" : ".wav");
    execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-n",
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-i",
        "pipe:0",
        ...(music
          ? ["-c:a", "libmp3lame", "-b:a", "256k"]
          : ["-c:a", "pcm_s16le"]),
        dest,
      ],
      { input: Buffer.from(a.buffer) },
    );
    console.log(dest);
  }
  return { add, save };
}
// Susunan akor, melodi dan permainan per bagian. Dua lagu pertama meneruskan motif bunyi-01.
const songs = [
  [
    "petik-fajar",
    3.7,
    [
      [50, 57, 64, 66],
      [43, 55, 59, 62],
      [47, 54, 62, 66],
      [45, 52, 59, 62],
      [40, 52, 55, 59],
      [42, 49, 57, 61],
    ],
    [69, 71, 69, 64, 66, 62, 64, 66],
  ],
  [
    "tuts-hening",
    4.1,
    [
      [48, 55, 62, 64],
      [41, 53, 57, 60],
      [45, 52, 60, 64],
      [43, 50, 57, 62],
      [38, 50, 53, 57],
      [40, 52, 55, 59],
    ],
    [67, 64, 65, 62, 60, 64, 67, 60],
  ],
  [
    "pelita-malam",
    4.8,
    [
      [45, 52, 59, 60],
      [41, 48, 55, 57],
      [48, 55, 60, 64],
      [43, 50, 55, 59],
      [38, 45, 53, 57],
      [40, 47, 55, 59],
    ],
    [64, 60, 59, 55, 57, 60, 59, 57],
  ],
  [
    "langit-pagi",
    3.35,
    [
      [43, 50, 59, 62],
      [48, 55, 60, 64],
      [40, 52, 55, 59],
      [38, 50, 57, 62],
      [45, 52, 55, 60],
      [47, 54, 59, 62],
    ],
    [67, 69, 71, 66, 64, 67, 62, 67],
  ],
];
const phrases = [
  "01231030",
  "21034130",
  "14302513",
  "01234130",
  "24103512",
  "41520310",
  "01231030",
  "12431000",
];
export { mix, noise, R, pi, wave };
if (process.argv[1]?.endsWith("sintesis.mjs"))
  for (const [k, [id, bar, chords, lead]] of songs.entries()) {
    const { add, save } = mix(Math.ceil(63 * bar + 8));
    const play = (s, n, v, type, pan = 0, d = 5) =>
      add(s, pan, v, wave(n, type, d));
    phrases.forEach((seq, p) =>
      [...seq].forEach((digit, i) => {
        const b = p * 8 + i,
          s = b * bar,
          [root, fifth, third, top] = chords[+digit],
          level = [0.78, 0.86, 0.99, 0.84, 0.67, 0.93, 1, 0.72][p];
        const note = (at, n, g, type, pan = 0, d = 5) =>
          play(s + bar * at, n, g * level, type, pan, d);
        note(0, root, 0.29, 2, -0.24, bar * 1.48);
        note(0.06, fifth, 0.16, 2, 0.36, bar * 1.38);
        if (k === 0 || k === 3) {
          const arp = [
            [root, fifth, third, top, null, third, fifth, null],
            [root, third, fifth, top, third, null, fifth, null],
            [root, null, third, fifth, null, top, null, third],
          ][(p + (k === 3 ? 1 : 0)) % 3];
          arp.forEach((n, j) => {
            if (n && !(b === 63 && j > 3) && !(p === 4 && j % 2))
              note(
                j / 8 + 0.002 * (1 + noise()),
                n,
                [0.5, 0.32, 0.3, 0.26, 0.19, 0.23, 0.19, 0.14][j],
                1,
                (n - 56) / 40,
              );
          });
          if (k === 3 && i % 2 === 0)
            note(0.21, top + 12, 0.13, 4, 0.28, bar * 1.12);
        } else if (k === 1) {
          note(0, root, 0.44, 0, -0.3);
          note(0.016, third, 0.33, 0, 0.06);
          note(0.028, top, 0.24, 0, 0.2);
          if (p !== 4 && b !== 63) note(0.5, fifth, 0.21, 0, -0.16);
          if ([2, 5, 6].includes(p)) note(0.72, third, 0.15, 1, 0.33);
        } else {
          note(0, third, 0.22, 2, 0.18, bar * 1.28);
          note(0.14, top, 0.23, 3, -0.15, bar * 1.12);
          if (i % 2 === 0) note(0.02, root, 0.24, 0, -0.2);
        }
        if (b === 63) return;
        if (p !== 4 && (i % 2 === 0 || p === 0 || p === 5)) {
          const pitch =
            p === 0 ? lead[i] : [top, third + 12, top + 12, third][(p + i) % 4];
          note(
            [0.74, 0.41, 0.22, 0.61][(p + i) % 4],
            pitch,
            k === 2 ? 0.14 : 0.19,
            k === 2 ? 4 : k === 0 ? 1 : 0,
            0.22,
            k === 2 ? bar : 5,
          );
        }
        if (p === 2 || p === 6) note(0.18, top, 0.085, 3, 0.35, bar * 1.28);
      }),
    );
    save(id, k === 2 ? 0.3 : 0.23, true);
  }

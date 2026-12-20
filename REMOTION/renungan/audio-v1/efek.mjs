import { mix, noise, R, pi, wave } from "./sintesis.mjs";
import fs from "node:fs";
for (const id of ["kain", "lonceng", "halaman", "ketuk", "kunci"])
  fs.copyFileSync(
    "out/bunyi-01/" + id + ".wav",
    "public/audio-v1/sfx/" + id + ".wav",
    fs.constants.COPYFILE_EXCL,
  );
function sound(id, d, fn, wet = 0.09) {
  const { add, save } = mix(d);
  function play(s, len, v, pan, gen) {
    const a = new Float32Array(Math.round(len * R));
    for (let i = 0; i < a.length; i++) {
      const t = i / R;
      a[i] = gen(t, t / len) * Math.min(1, i / 100, (a.length - i) / 480);
    }
    add(s, pan, v, a);
  }
  function tone(s, len, f, v, pan = 0, end = f, decay = 5) {
    play(
      s,
      len,
      v,
      pan,
      (t, u) =>
        Math.sin(2 * pi * t * (f + u * (end - f) * 0.5)) * Math.exp(-decay * u),
    );
  }
  function air(s, len, v, pan, low, high, flutter = 0) {
    let a = 0,
      b = 0;
    play(s, len, v, pan, (t, u) => {
      const x = noise();
      a += low * (x - a);
      b += high * (x - b);
      return (
        (b - a) * Math.sin(pi * u) ** 1.6 * (1 + 0.22 * Math.sin(flutter * t))
      );
    });
  }
  fn({ play, tone, air, add });
  save(id, wet);
}
sound("pena", 2.6, ({ air }) => {
  for (let i = 0; i < 13; i++)
    air(
      0.03 + i * 0.17,
      0.15 + 0.075 * noise(),
      0.5 + 0.25 * noise(),
      (i - 6) / 24,
      0.32,
      0.78,
      144,
    );
});
sound("kuas", 1.6, ({ air }) => {
  air(0, 0.82, 0.75, -0.18, 0.03, 0.26, 32);
  air(0.68, 0.56, 0.46, 0.18, 0.09, 0.32, 45);
});
sound("sapuan", 1.3, ({ air, tone }) => {
  air(0, 0.64, 0.8, -0.44, 0.004, 0.058);
  air(0.23, 0.63, 0.5, 0.5, 0.012, 0.098);
  tone(0.39, 0.84, 125, 0.05, 0, 60);
});
sound("titik", 0.54, ({ tone }) => {
  tone(0.02, 0.28, 570, 0.8, 0, 240);
  tone(0.03, 0.18, 980, 0.07, 0, 410);
});
sound(
  "kilau",
  3.6,
  ({ tone }) =>
    [880, 1318, 1760, 2217].forEach((f, i) =>
      tone(0.12 * i, 2.6, f, 1 / (1 + i), i * 0.18 - 0.32),
    ),
  0.27,
);
sound(
  "gong",
  7,
  ({ tone }) =>
    [98, 147.4, 198, 268, 310, 399, 578].forEach((f, i) =>
      tone(0.012, 6.5 - i * 0.6, f, 1 / (1 + i * 0.77), 0, f * 0.995, 5),
    ),
  0.33,
);
sound("pintu", 2.8, ({ tone, air, play }) => {
  air(0.08, 0.23, 0.36, 0, 0.02, 0.45);
  tone(0.15, 0.37, 138, 0.33);
  play(
    0.29,
    1.3,
    0.19,
    -0.12,
    (t, u) =>
      Math.sin(pi * u) ** 2 *
      Math.sin(2 * pi * (218 * t - 38 * t * t) + 0.76 * Math.sin(t * 38)) *
      (0.64 + 0.36 * Math.cos(100 * t)),
  );
  tone(1.73, 0.74, 94, 0.5);
  air(1.68, 0.18, 0.64, 0.22, 0.03, 0.24);
});
sound("langkah", 3.6, ({ tone, air }) => {
  for (let i = 0; i < 5; i++) {
    const t = i * 0.64,
      p = i % 2 ? 0.18 : -0.18;
    air(t, 0.21, 0.64, p, 0.012, 0.25);
    tone(t + 0.052, 0.35, 112 + noise() * 8, 0.34, p, 76);
    air(t + 0.12, 0.24, 0.3, p, 0.04, 0.37);
  }
});
sound("air", 3, ({ tone }) =>
  [0, 0.39, 1.14].forEach((s, i) => {
    tone(s, 0.2, 520 + i * 84, 0.66, i * 0.13, 1550, 6);
    tone(s + 0.05, 0.7, 876 + i * 60, 0.15, -0.14);
  }),
);
sound("angin", 22, ({ air }) => {
  for (let i = 0; i < 5; i++)
    air(i * 3.3, 8, 0.8, i % 2 ? 0.54 : -0.54, 0.002, 0.021, 2.6);
});
sound(
  "hujan",
  24,
  ({ air, tone }) => {
    for (let i = 0; i < 7; i++)
      air(i * 2.6, 8, 0.4, i % 2 ? 0.62 : -0.62, 0.06, 0.57, 1);
    for (let i = 0; i < 670; i++) {
      const t = 0.5 + Math.abs(noise()) * 22.6;
      tone(t, 0.037, 820 + noise() * 460, 0.045 * (1 + noise()), noise());
    }
  },
  0.04,
);
sound("ombak", 24, ({ air }) => {
  for (let i = 0; i < 4; i++) {
    air(i * 5, 8, 0.9, -0.3, 0.002, 0.038);
    air(i * 5 + 1.7, 6, 0.18, 0.4, 0.03, 0.41);
  }
});
sound(
  "burung",
  7,
  ({ play }) => {
    for (const t of [0.2, 2.3, 5.1])
      for (let j = 0; j < 3; j++)
        play(
          t + j * 0.23,
          0.185,
          0.6,
          Math.sin(t) * 0.5,
          (s, u) =>
            Math.sin(2 * pi * (s * (1900 + 120 * j) + 28 * Math.sin(s * 18))) *
            Math.sin(pi * u) ** 2,
        );
  },
  0.18,
);
sound("nyala", 10, ({ air, tone }) => {
  air(0, 10, 0.4, 0, 0.006, 0.08, 12);
  for (let i = 0; i < 35; i++) {
    const t = 0.2 + Math.abs(noise()) * 9.4;
    air(t, 0.047, 0.38, noise(), 0.06, 0.7);
    tone(t, 0.08, 330 + noise() * 140, 0.09);
  }
});
sound(
  "tanda-fajar",
  5.4,
  ({ add, tone }) => {
    [62, 66, 69, 74].forEach((n, i) =>
      add(i * 0.44, (i - 1) * 0.11, 0.5, wave(n, 1, 4)),
    );
    tone(1.33, 3.9, 147, 0.19);
    tone(1.33, 3.9, 294, 0.08);
  },
  0.26,
);

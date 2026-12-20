import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
const root = "public/audio-v1/";
const data = [
  [
    "petik-fajar",
    "Petik Fajar",
    "Harapan",
    "Petikan senar, lapisan nada hangat dan melodi ringan.",
  ],
  [
    "tuts-hening",
    "Tuts Hening",
    "Meditasi",
    "Tuts lembut, akor panjang dan ruang untuk narasi.",
  ],
  [
    "pelita-malam",
    "Pelita Malam",
    "Doa",
    "Nada rendah dan gesekan sintetis yang mengalun pelan.",
  ],
  [
    "langit-pagi",
    "Langit Pagi",
    "Sukacita",
    "Petikan bergerak dan nada tinggi menyerupai suling.",
  ],
  ["halaman", "Balik halaman", "Tulisan"],
  ["pena", "Goresan pena", "Tulisan"],
  ["kuas", "Sapuan kuas", "Tulisan"],
  ["kain", "Gesekan kain", "Benda"],
  ["kunci", "Kunci logam", "Benda"],
  ["pintu", "Engsel pintu", "Benda"],
  ["ketuk", "Dua ketukan", "Benda"],
  ["langkah", "Langkah pelan", "Benda"],
  ["lonceng", "Lonceng hening", "Spiritual"],
  ["gong", "Resonansi gong", "Spiritual"],
  ["tanda-fajar", "Tanda Fajar", "Identitas"],
  ["sapuan", "Lintasan lembut", "Transisi"],
  ["titik", "Titik tekan", "Transisi"],
  ["kilau", "Kilau cahaya", "Transisi"],
  ["angin", "Angin sore", "Alam"],
  ["air", "Tetes air", "Alam"],
  ["hujan", "Hujan lembut", "Alam"],
  ["ombak", "Debur ombak", "Alam"],
  ["burung", "Kicau pagi", "Alam"],
  ["nyala", "Api kecil", "Alam"],
];
const registry = {};
for (const [id, title, category, description] of data) {
  const music = !!description,
    file = (music ? "musik/" : "sfx/") + id + (music ? ".mp3" : ".wav");
  const path = root + file;
  const {
    streams: [s],
  } = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_streams",
      "-of",
      "json",
      path,
    ]),
  );
  const log = spawnSync(
    "ffmpeg",
    [
      "-nostats",
      "-hide_banner",
      "-i",
      path,
      "-af",
      "ebur128=peak=true:framelog=verbose",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  ).stderr;
  const lufs = Number(log.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const peak = Number(log.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  if (!Number.isFinite(peak)) throw Error(log);
  const starter = ["halaman", "kain", "ketuk", "kunci", "lonceng"].includes(id);
  const info = {
    lufs: Number.isFinite(lufs) ? lufs : null,
    peak,
    title,
    category,
    description:
      description ?? "Efek sintetis untuk adegan " + category.toLowerCase(),
    file,
    music,
    seconds: +(+s.duration).toFixed(3),
    hz: +s.sample_rate,
    channels: s.channels,
    sha256: createHash("sha256").update(fs.readFileSync(path)).digest("hex"),
    source: starter
      ? "bunyi-01 / bunyi.mjs"
      : music
        ? "audio-v1 / sintesis.mjs"
        : "audio-v1 / efek.mjs",
    date: "2026-12-14",
    license: "Sintesis lokal untuk proyek KONTEN",
    credit: "Tidak ada sampel atau atribusi pihak ketiga yang teridentifikasi.",
    gain: music
      ? Math.min(-4, Math.round(-27 - lufs))
      : Math.min(
          -7,
          Math.round(
            (category === "Alam" ? -40 : -34) -
              (Number.isFinite(lufs) ? lufs : -18),
          ),
        ),
  };
  registry[id] = info;
  console.log(id, info.seconds, info.lufs);
}
fs.mkdirSync("src/audio", { recursive: true });
fs.writeFileSync("src/audio/registry.json", JSON.stringify(registry, null, 2), {
  flag: "wx",
});
fs.writeFileSync(root + "lisensi.json", JSON.stringify(registry, null, 2), {
  flag: "wx",
});

import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const dir = "public/audio-v1/",
  read = (f) => fs.readFileSync(f, "utf8");
const source = read(dir + "lisensi.json");
if (source !== read("src/audio/registry.json"))
  throw Error("Register Remotion berbeda dari lisensi");
const data = JSON.parse(source);
for (const item of Object.values(data)) {
  const file = dir + item.file;
  if (
    createHash("sha256").update(fs.readFileSync(file)).digest("hex") !==
    item.sha256
  )
    throw Error(file);
  const pcm = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-ac",
      "1",
      "-ar",
      "8000",
      "-f",
      "s16le",
      "pipe:1",
    ],
    { maxBuffer: 10000000 },
  );
  const bins = Array(114).fill(0);
  for (let i = 0; i < pcm.length; i += 2) {
    const k = Math.floor((i / pcm.length) * bins.length);
    bins[k] = Math.max(bins[k], Math.abs(pcm.readInt16LE(i)));
  }
  const max = Math.max(...bins);
  if (!max) throw Error("Hening " + file);
  item.wave = bins.map((v) => Math.round(100 * Math.sqrt(v / max)));
}
fs.writeFileSync(
  dir + "index.html",
  read("audio-v1/katalog.html").replace(
    "__DATA__",
    JSON.stringify(data).replaceAll("<", "\\u003c"),
  ),
);
console.log("Katalog dan checksum OK", Object.keys(data).length);

// Hitung amplitudo RMS per bingkai sebelum render. Tidak memuat audio ke browser.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const [input, output, rate = "30"] = process.argv.slice(2);
const fps = Number(rate);
if (
  !input ||
  !output?.endsWith(".json") ||
  !Number.isFinite(fps) ||
  fps < 1 ||
  fps > 240
)
  throw Error("node motion-levels.mjs audio.wav hasil.json [fps]");
const r = spawnSync(
  "ffmpeg",
  [
    "-nostdin",
    "-v",
    "error",
    "-i",
    input,
    "-map",
    "0:a:0",
    "-ac",
    "1",
    "-ar",
    "24000",
    "-f",
    "s16le",
    "pipe:1",
  ],
  { maxBuffer: 256 * 1024 * 1024 },
);
if (r.error || r.status !== 0) throw r.error ?? Error(r.stderr.toString());
const levels = [];
let smoothed = 0;
const sample = (i) =>
  Math.min(r.stdout.length / 2, Math.round((i * 24000) / fps));
for (let frame = 0; sample(frame) < r.stdout.length / 2; frame++) {
  let sum = 0;
  const a = sample(frame),
    b = sample(frame + 1);
  for (let i = a; i < b; i++) sum += (r.stdout.readInt16LE(2 * i) / 32768) ** 2;
  const v = Math.min(1, Math.sqrt(sum / (b - a)) * 4);
  smoothed = Math.max(v, smoothed * Math.exp(-8 / fps));
  levels.push(+smoothed.toFixed(4));
}
fs.writeFileSync(output, JSON.stringify(levels), { flag: "wx" });
console.log(levels.length, "bingkai pada", fps, "fps");

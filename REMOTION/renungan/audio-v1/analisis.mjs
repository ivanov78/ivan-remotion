import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const [input, out, threshold = "-40"] = process.argv.slice(2);
if (!input || !out?.endsWith(".json") || !(+threshold < 0 && +threshold >= -90))
  throw Error(
    "node audio-v1/analisis.mjs public/narasi.wav src/audio/baru.json [-40]",
  );
const local = path.relative("public", input).replaceAll("\\", "/");
if (local.startsWith("../") || path.isAbsolute(local))
  throw Error("Pilih berkas di public agar dapat diputar oleh staticFile.");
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
    "-af",
    "highpass=f=85",
    "-ar",
    "16000",
    "-ac",
    "1",
    "-f",
    "s16le",
    "pipe:1",
  ],
  { maxBuffer: 256 * 1024 * 1024 },
);
if (r.error || r.status !== 0 || !r.stdout.length)
  throw r.error ?? Error(r.stderr.toString());
const samples = r.stdout.length / 2,
  stepMs = 20,
  step = 320;
const levels = [];
for (let j = 0; j < samples; j += step) {
  let sum = 0;
  const stop = Math.min(samples, j + step);
  for (let i = j; i < stop; i++)
    sum += (r.stdout.readInt16LE(2 * i) / 32768) ** 2;
  levels.push(
    Math.max(-90, Math.round(10 * Math.log10(sum / (stop - j) + 1e-10))),
  );
}
const curve = Array(levels.length).fill(0);
for (let i = 0; i < levels.length; i++) {
  const strength = Math.max(
    0,
    Math.min(1, (levels[i] - Number(threshold) + 4) / 8),
  );
  if (!strength) continue;
  // Mulai turun 160 ms sebelumnya. Tahan 320 ms, lalu pulih 900 ms.
  for (let j = Math.max(0, i - 8); j < Math.min(curve.length, i + 62); j++) {
    const p = Math.max(0, Math.min(1, (j - i + 8) / 6, (i + 61 - j) / 45));
    curve[j] = Math.max(
      curve[j],
      Math.round(100 * strength * p * p * (3 - 2 * p)),
    );
  }
}
const result = {
  source: local,
  sha256: createHash("sha256").update(fs.readFileSync(input)).digest("hex"),
  stepMs,
  durationMs: Math.round(samples / 16),
  threshold: +threshold,
  curve,
};
fs.writeFileSync(out, JSON.stringify(result), { flag: "wx" });
console.log(
  out,
  result.durationMs,
  "ms",
  curve.filter((x) => x > 80).length / curve.length,
);

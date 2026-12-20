import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
const dir = "public/audio-v1/";
const data = JSON.parse(fs.readFileSync(dir + "lisensi.json"));
const hash = (file) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex");
assert.deepEqual(data, JSON.parse(fs.readFileSync("src/audio/registry.json")));
for (const a of Object.values(data)) {
  assert.equal(hash(dir + a.file), a.sha256);
  assert.ok(
    a.seconds > 0 &&
      a.peak < 0 &&
      a.hz === 48000 &&
      a.channels === 2 &&
      a.source &&
      a.license &&
      a.credit,
  );
}
const v = {
  map: JSON.parse(fs.readFileSync("src/audio/nazaret.json")),
  startMs: 1400,
  durationMs: 15800,
};
assert.equal(hash("public/" + v.map.source), v.map.sha256);
buildSync({
  entryPoints: ["src/audio/index.tsx"],
  bundle: true,
  platform: "node",
  packages: "external",
  outfile: "out/audio-v1/verifikasi.cjs",
});
const mix = createRequire(import.meta.url)("../out/audio-v1/verifikasi.cjs");
let full = 0;
for (let t = 0; t < 21000; t += 20) {
  const track = { id: "petik-fajar" },
    g = mix.gainAt(t, 21000, track, v);
  assert.ok(g >= 0 && g <= 1);
  if (mix.reduction(t, v) === 1) {
    assert.ok(
      Math.abs(20 * Math.log10(g) - data["petik-fajar"].gain + 9) < 0.001,
    );
    full++;
  }
  assert.equal(
    mix.gainAt(t, 21000, { ...track, duckDb: 0 }, v),
    mix.gainAt(t, 21000, track),
  );
}
assert.ok(full > 0);
assert.equal(mix.reduction(1200, v), 0);
assert.equal(mix.reduction(19000, v), 0);
const keys = ["id", ...Object.keys(data["petik-fajar"])];
const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"';
const csv = [
  keys,
  ...Object.entries(data).map(([id, a]) => [
    id,
    ...keys.slice(1).map((k) => a[k]),
  ]),
]
  .map((row) => row.map(quote).join(","))
  .join("\r\n");
fs.writeFileSync(dir + "lisensi.csv", "\ufeff" + csv);
console.log(
  "OK",
  Object.keys(data).length,
  "aset, narasi sesuai, ducking penuh",
  full * 20,
  "ms",
);

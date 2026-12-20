// Simulasi di out dengan data sintetis. Tidak menggunakan rekaman atau proyek pengguna.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { app, read, write } from "./audio.mjs";
import { options } from "./kreatif.mjs";
import { root } from "./kontrol.mjs";
assert.equal(options([]).mode, "CONSULT");
assert.deepEqual(
  options([]).formats.map((f) => f.key),
  ["1080x1920"],
);
assert.equal(options(["--lebar"]).formats[0].key, "1920x1080");
assert.equal(options(["--format=semua"]).formats.length, 4);
assert.equal(options(["--arahan=Kartun hangat"]).mode, "DIRECTED");
assert.equal(
  options(["--mode=CUSTOM", "--arahan=Lilin", "--format=1920x800"]).formats
    .length,
  1,
);
assert.throws(() => options(["--format=1:1,1080x1080"]));
assert.throws(() => options(["--format=1919x800"]));
fs.mkdirSync(path.join(app, "out"), { recursive: true });
const dir = fs.mkdtempSync(path.join(app, "out", "tes-kreatif-"));
const local = path.join(dir, "REMOTION/renungan");
for (const name of ["PROJECTS/MASUK", "INOVASI", "REMOTION/renungan/public"])
  fs.mkdirSync(path.join(dir, name), { recursive: true });
for (const name of [
  "MASTER-PROMPT.md",
  "SARAN-AI.md",
  "KREATIF.md",
  "QUALITY-STANDARD.md",
  "PRODUCTION-PIPELINE.md",
  "PROMPTS",
  "REMOTION/renungan/pipeline",
  "REMOTION/renungan/pipeline.mjs",
])
  fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
write(path.join(dir, "INOVASI/stabil.json"), {
  versi: "simulasi",
  pustaka: [],
  rujukan: [],
  standar: { fps: 30 },
});
function cli(args, error) {
  const r = spawnSync(
    process.execPath,
    [path.join(local, "pipeline.mjs"), ...args, "--uji"],
    { cwd: dir, encoding: "utf8" },
  );
  if (error) {
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, error);
  } else assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}
const audio = path.join(local, "public/test.wav");
const ff = (...args) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-n", ...args]);
ff("-f", "lavfi", "-i", "sine=d=1", audio);
const id = cli(["mulai", audio, "--format=160x90,90x160", "--siapkan"]).match(
  /uji-test-[a-f0-9]+/,
)[0];
const p = path.join(local, "out/uji-produksi", id);
const put = (rel, v = "Simulasi") => write(path.join(p, rel), v);
const send = (n) => cli(["serah", id, String(n), "SIMULASI struktur saja"]);
fs.copyFileSync(audio, path.join(p, "audio/final.wav"));
const { hash } = await import("./kontrol.mjs");
put("audio/edit.json", { hasilMs: 1000 });
put("audio/duck.json", {
  source: "test.wav",
  durationMs: 1000,
  sha256: hash(audio),
});
put("audio/catatan.md");
put("transcript/kata.json", [{ text: "pulang", startMs: 0, endMs: 900 }]);
put("transcript/narasi.txt", "pulang");
put("storyboard/motion-aligned.json", {});
put("analysis/analisis-narasi.md");
for (const name of ["peta-emosi", "momen-penting"])
  put("analysis/" + name + ".json", [{ atMs: 0, catatan: "uji" }]);
assert.match(send(1), /1B/);
assert.match(
  fs.readFileSync(path.join(p, "consultation/PROMPT-SARAN-AI.md"), "utf8"),
  /0 ms pulang/,
);
cli(["serah", id, "2", "tes"], /1B/);
put("consultation/konsep.json", {
  A: "pintu",
  B: "kursi",
  C: "jalan",
  rekomendasi: "B",
});
cli(["pilih", id, "B", "--otomatis"], /AUTO/);
assert.match(cli(["dashboard", id]), /Menunggu pilihan pengguna/);
assert.match(cli(["pilih", id, "B akhir A"]), /Giliran Claude Code/);
assert.match(
  fs.readFileSync(path.join(p, "handoff/laporan-1B.md"), "utf8"),
  /B akhir A/,
);
cli(["pilih", id, "C"], /sudah ada/);
put("storyboard/creative-direction.md");
const scene = {
  id: "1",
  startMs: 0,
  endMs: 1000,
  visual: "kursi",
  narasi: "pulang",
  kamera: "diam",
  cahaya: "samping",
  akting: "menoleh",
  framing: { "160x90": "kiri" },
};
put("storyboard/storyboard.json", { scenes: [scene] });
cli(["cek", id], /framing/);
scene.framing["90x160"] = "tengah";
fs.writeFileSync(
  path.join(p, "storyboard/storyboard.json"),
  JSON.stringify({ scenes: [scene] }),
);
assert.match(send(2), /Giliran Antigravity/);
put("assets/manifest.json", {
  assets: [{ id: "1", source: "simulasi", license: "uji" }],
});
put("assets/visual.md");
assert.match(send(3), /Giliran Codex/);
for (const [n, base] of [
  [4, "preview/preview"],
  [6, "final/video"],
]) {
  const file = path.join(p, base + ".mp4"),
    second = path.join(p, base + "-90x160.mp4");
  ff("-f", "lavfi", "-i", "color=s=160x90:r=30:d=1", "-i", audio, file);
  put(n === 4 ? "preview/integrasi.md" : "final/qc.md");
  if (n === 6) put("final/kredit.md");
  cli(["cek", id], /90x160/);
  fs.copyFileSync(file, second);
  cli(["cek", id], /Format video/);
  ff(
    "-f",
    "lavfi",
    "-i",
    "color=s=90x160:r=30:d=1",
    "-i",
    audio,
    second + ".new.mp4",
  );
  fs.renameSync(second + ".new.mp4", second);
  send(n);
  if (n === 4) {
    put("review/review.md");
    send(5);
  }
}
assert.equal(read(path.join(p, "handoff/6.json")).stage, 6);
const finalReport = cli(["dashboard", id]);
assert.match(finalReport, /Produksi lokal selesai/);
assert.doesNotMatch(finalReport, /Prompt siap salin/);
console.log("Lulus simulasi 1–6, 1B, dua ukuran dan penolakan data salah");

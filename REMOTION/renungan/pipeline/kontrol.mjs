import fs from "node:fs";
import { outputs, timeline } from "./kreatif.mjs";
import path from "node:path";
import { createHash } from "node:crypto";
import { app, read, probe } from "./audio.mjs";
export const root = path.resolve(app, "../..");
export const stages = [
  [
    "Codex",
    "01-CODEX-AUDIO",
    "audio/final.wav",
    "audio/edit.json",
    "audio/duck.json",
    "transcript/kata.json",
    "transcript/narasi.txt",
    "storyboard/motion-aligned.json",
    "audio/catatan.md",
  ],
  [
    "Claude AI",
    "02-CLAUDE-DIRECTOR",
    "storyboard/storyboard.json",
    "storyboard/creative-direction.md",
  ],
  [
    "Antigravity",
    "03-ANTIGRAVITY-VISUAL",
    "assets/manifest.json",
    "assets/visual.md",
  ],
  ["Codex", "04-CODEX-MOTION", "preview/preview.mp4", "preview/integrasi.md"],
  ["Claude AI", "05-CLAUDE-REVIEW", "review/review.md"],
  [
    "Codex",
    "06-CODEX-FINAL",
    "final/video.mp4",
    "final/qc.md",
    "final/kredit.md",
  ],
];
export function assert(v, msg) {
  if (!v) throw Error(msg);
}
export const hash = (f) =>
  createHash("sha256").update(fs.readFileSync(f)).digest("hex");
export function inside(dir, rel) {
  const full = path.resolve(dir, rel);
  assert(
    full.startsWith(path.resolve(dir) + path.sep),
    "Jalur di luar folder " + rel,
  );
  if (fs.existsSync(full))
    assert(
      fs.realpathSync(full).startsWith(fs.realpathSync(dir) + path.sep),
      "Tautan di luar folder " + rel,
    );
  return full;
}
export function snapshot(cfg) {
  const result = {};
  function record(rel) {
    const target = inside(app, rel);
    if (fs.statSync(target).isDirectory())
      for (const name of fs.readdirSync(target)) record(rel + "/" + name);
    else result[rel] = hash(target);
  }
  for (const rel of [...cfg.rujukan, ...cfg.pustaka.map((x) => x.path)])
    record(rel);
  return result;
}
export function checkVideo(f, settings, ms) {
  const info = probe(f),
    v = info.streams.find((s) => s.codec_type === "video");
  assert(
    v && info.streams.some((s) => s.codec_type === "audio"),
    "Perlu gambar dan suara",
  );
  const [a, b] = v.avg_frame_rate.split("/").map(Number);
  assert(
    v.width === settings.width &&
      v.height === settings.height &&
      Math.abs(a / b - settings.fps) < 0.01,
    "Format video berbeda dari brief",
  );
  assert(
    Number(v.duration ?? info.format.duration) * 1000 + 1000 / settings.fps >=
      ms,
    "Video lebih pendek dari narasi",
  );
}
export function checkStage(p, n, meta) {
  const at = (rel) => inside(p, rel);
  const files = stages[n - 1].slice(2);
  const result = {};
  function record(rel) {
    const f = at(rel);
    assert(
      fs.existsSync(f) && fs.statSync(f).isFile() && fs.statSync(f).size > 0,
      "Belum tersedia " + rel,
    );
    if (/\.(txt|md)$/i.test(rel))
      assert(fs.readFileSync(f, "utf8").trim().length > 0, "Kosong " + rel);
    if (rel.endsWith(".json")) read(f);
    result[rel] = hash(f);
  }
  for (const rel of files) record(rel);
  const extra = outputs(meta, n);
  for (const rel of extra) record(rel);
  const ms = read(at("audio/edit.json")).hasilMs;
  assert(Number.isFinite(ms) && ms > 0, "Durasi tidak sah");
  if (n === 1) {
    if (meta.creative) timeline(p, ms);
    const map = read(at("audio/duck.json")),
      words = read(at("transcript/kata.json"));
    assert(
      map.sha256 === result["audio/final.wav"] &&
        hash(inside(app, "public/" + map.source)) === map.sha256 &&
        Math.abs(map.durationMs - ms) < 3,
      "Audio dan peta ducking berbeda",
    );
    assert(
      Array.isArray(words) &&
        words.some((w) => w.text?.trim() && Number.isFinite(w.startMs)),
      "Transkrip kosong",
    );
  }
  if (n === 2) {
    const { scenes } = read(at(files[0]));
    assert(Array.isArray(scenes) && scenes.length > 0, "scenes kosong");
    let last = 0;
    const ids = new Set();
    for (const s of scenes) {
      if (meta.creative)
        assert(
          s.kamera?.trim() &&
            s.cahaya?.trim() &&
            s.akting?.trim() &&
            meta.creative.formats.every((f) => s.framing?.[f.key]?.trim()),
          "Lengkapi kamera, cahaya, akting dan framing " + s.id,
        );
      assert(
        typeof s.id === "string" &&
          s.id.trim() &&
          !ids.has(s.id) &&
          Number.isInteger(s.startMs) &&
          Number.isInteger(s.endMs) &&
          s.startMs >= last &&
          s.endMs > s.startMs &&
          s.endMs <= ms &&
          s.visual?.trim() &&
          s.narasi?.trim(),
        "Periksa adegan " + s.id,
      );
      ids.add(s.id);
      last = s.endMs;
    }
  }
  if (n === 3) {
    const { assets } = read(at(files[0]));
    assert(Array.isArray(assets) && assets.length, "Manifest kosong");
    for (const a of assets) {
      assert(
        a.id && a.source && a.license,
        "Aset harus memiliki ID, sumber dan catatan lisensi",
      );
      if (a.file) {
        assert(a.file.startsWith("assets/"), "Aset harus di assets/");
        record(a.file);
      }
    }
  }
  if (n === 4 || n === 6)
    [files[0], ...extra].forEach((rel, i) =>
      checkVideo(
        at(rel),
        { ...meta.settings, ...meta.creative?.formats[i] },
        ms,
      ),
    );
  return result;
}
export function verify(p, meta) {
  for (const [rel, sha] of Object.entries(meta.inputs))
    assert(hash(inside(p, rel)) === sha, "Bahan berubah " + rel);
  const changed = Object.entries(meta.libraries)
    .filter(
      ([rel, sha]) =>
        !fs.existsSync(inside(app, rel)) || hash(inside(app, rel)) !== sha,
    )
    .map(([rel]) => rel);
  assert(
    !changed.length,
    "Versi berubah. Periksa kompatibilitas atau gunakan revisi baru. " +
      changed.join(", "),
  );
  for (let i = 1; i <= 6; i++) {
    const receipt = path.join(p, "handoff", i + ".json");
    if (!fs.existsSync(receipt)) return i;
    const prev = read(receipt);
    for (const [rel, sha] of Object.entries(prev.files))
      assert(hash(inside(p, rel)) === sha, "Hasil serah terima berubah " + rel);
  }
  return 7;
}

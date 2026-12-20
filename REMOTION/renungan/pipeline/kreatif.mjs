import fs from "node:fs";
import path from "node:path";
import { read, write } from "./audio.mjs";
import { assert, inside, hash } from "./kontrol.mjs";

const presets = {
  "9:16": "1080x1920",
  "16:9": "1920x1080",
  "1:1": "1080x1080",
  "4:5": "1080x1350",
};
export function options(args) {
  function value(key, fallback) {
    const found = args.filter((x) => x.startsWith("--" + key + "="));
    if (!found.length) return fallback;
    const v = found[0].slice(key.length + 3).trim();
    assert(found.length === 1 && v, "Periksa --" + key);
    return v;
  }
  const arah = value("arahan", "");
  const mode = value("mode", arah ? "DIRECTED" : "CONSULT").toUpperCase();
  assert(
    ["CONSULT", "AUTO", "DIRECTED", "CUSTOM"].includes(mode),
    "Mode tidak dikenal",
  );
  assert(arah || ["CONSULT", "AUTO"].includes(mode), "Tuliskan --arahan=...");
  const wide = args.includes("--lebar");
  const raw = value("format", wide ? "16:9" : "9:16");
  assert(!wide || raw === "16:9", "Pilih --lebar atau --format");
  const ids = (raw === "semua" ? Object.keys(presets) : raw.split(",")).map(
    (v) => v.trim().toLowerCase().replace("×", "x"),
  );
  const formats = ids.map((id) => {
    const key = Object.hasOwn(presets, id) ? presets[id] : id;
    assert(/^\d{2,5}x\d{2,5}$/.test(key), "Format tidak sah " + id);
    const [width, height] = key.split("x").map(Number);
    assert(
      [width, height].every((n) => n >= 16 && n % 2 === 0) &&
        key === width + "x" + height,
      "Ukuran harus genap dan minimal 16 piksel",
    );
    return { key, width, height };
  });
  assert(
    new Set(formats.map((f) => f.key)).size === formats.length,
    "Format ganda",
  );
  return { mode, arah, formats };
}
export const analysis = [
  "analysis/analisis-narasi.md",
  "analysis/peta-emosi.json",
  "analysis/momen-penting.json",
];
const dir = "consultation/";
const decision = dir + "keputusan-kreatif.json";
export const pending = (p, m) =>
  m.creative && !fs.existsSync(inside(p, decision));
export function outputs(m, n) {
  if (!m.creative) return [];
  if (n === 1) return analysis;
  if (n === 2)
    return [
      decision,
      ...(m.creative.mode === "CONSULT" ? [dir + "konsep.json"] : []),
    ];
  if (n === 4 || n === 6)
    return m.creative.formats
      .slice(1)
      .map(
        (f) => (n === 4 ? "preview/preview-" : "final/video-") + f.key + ".mp4",
      );
  return [];
}
export function timeline(p, ms) {
  for (const rel of analysis.slice(1)) {
    const rows = read(inside(p, rel));
    assert(
      Array.isArray(rows) &&
        rows.length &&
        rows.every(
          (r, i) =>
            Number.isInteger(r.atMs) &&
            r.atMs >= 0 &&
            r.atMs < ms &&
            (!i || r.atMs >= rows[i - 1].atMs) &&
            r.catatan?.trim(),
        ),
      "Periksa atMs dan catatan di " + rel,
    );
  }
}
export function prompt(p, m) {
  const load = (rel) => fs.readFileSync(inside(p, rel), "utf8").trim();
  const data = ["transcript/narasi.txt", ...analysis, "audio/catatan.md"].map(
    (r) => "## " + r + "\n" + load(r),
  );
  const words = read(inside(p, "transcript/kata.json"));
  const marks = [];
  for (const [i, w] of words.entries()) {
    const gap = w.startMs - words[i - 1]?.endMs;
    if (i % 12 === 0 || gap >= 450)
      marks.push(
        w.startMs +
          " ms " +
          w.text.trim() +
          (gap >= 450 ? " (selisih " + gap + " ms)" : ""),
      );
  }
  data.push(
    "## Penanda kata dan perkiraan jeda, periksa lewat audio\n" +
      marks.join("\n"),
  );
  const body = [
    load("brief/SARAN-AI.md"),
    JSON.stringify(m.creative),
    "Pustaka lokal: " +
      read(inside(p, "brief/stabil.json"))
        .pustaka.map((x) => x.id)
        .join(", "),
    "Durasi ms " + read(inside(p, "audio/edit.json")).hasilMs,
    ...data,
  ].join("\n\n");
  const f = inside(p, dir + "PROMPT-SARAN-AI.md");
  if (!fs.existsSync(f)) write(f, body);
  assert(
    fs.readFileSync(f, "utf8") === body,
    "Prompt berbeda dari bahan yang diserahkan",
  );
  return f;
}
export function decide(p, m, note, auto) {
  const { mode } = m.creative;
  assert(auto === (mode === "AUTO"), "--otomatis hanya dan wajib untuk AUTO");
  assert(note.trim(), "Tuliskan keputusan lengkap");
  const files = {};
  if (mode === "CONSULT") {
    const rel = dir + "konsep.json",
      f = inside(p, rel);
    const v = read(f);
    assert(
      ["A", "B", "C", "rekomendasi"].every(
        (k) => typeof v[k] === "string" && v[k].trim(),
      ) && new Set([v.A, v.B, v.C]).size === 3,
      "Perlu tiga uraian A/B/C berbeda dan rekomendasi",
    );
    files[rel] = hash(f);
  }
  write(inside(p, decision), {
    ...m.creative,
    asal: auto ? "AUTO" : "pengguna",
    pilihan: note,
    files,
  });
}
export function verifyCreative(p, m, n) {
  if (!m.creative) return;
  assert(
    JSON.stringify(read(inside(p, "brief/arah.json"))) ===
      JSON.stringify(m.creative),
    "Arahan berubah",
  );
  if (n >= 2 && !pending(p, m)) {
    const d = read(inside(p, decision));
    assert(
      d.pilihan?.trim() && d.mode === m.creative.mode,
      "Keputusan tidak lengkap",
    );
    if (d.mode === "CONSULT")
      assert(
        d.files[dir + "konsep.json"] === hash(inside(p, dir + "konsep.json")),
        "Konsep berubah",
      );
  }
}

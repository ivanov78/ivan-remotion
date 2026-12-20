import path from "node:path";
import { report } from "./pipeline/giliran.mjs";
import {
  options,
  outputs,
  pending,
  prompt as advice,
  decide,
  verifyCreative,
} from "./pipeline/kreatif.mjs";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { app, prepare, probe, read, write } from "./pipeline/audio.mjs";
import {
  assert,
  root,
  hash,
  inside,
  snapshot,
  stages,
  verify,
  checkStage,
} from "./pipeline/kontrol.mjs";
const [command = "status", ...args] = process.argv.slice(2);
const has = (s) => args.includes("--" + s);
const params = args.filter((s) => !s.startsWith("--"));
const store = has("uji")
  ? path.join(app, "out", "uji-produksi")
  : path.join(root, "PROJECTS");
const inbox = path.join(root, "PROJECTS", "MASUK");
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 48)
    .replace(/^-+|-+$/g, "") || "renungan";
const uid = () => randomUUID().slice(0, 8);
const cfg = () => read(path.join(root, "INOVASI/stabil.json"));
const files = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => e.name);
const known = () =>
  fs
    .readdirSync(store, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() &&
        fs.existsSync(path.join(store, e.name, "proyek.json")),
    )
    .map((e) => e.name);
const stage = (p) => {
  for (let i = 1; i <= 6; i++)
    if (!fs.existsSync(path.join(p, "handoff", i + ".json"))) return i;
  return 7;
};
function get(id) {
  if (!id) {
    const active = known().filter((x) => stage(path.join(store, x)) < 7);
    assert(
      active.length === 1,
      "Tentukan ID proyek. Proyek aktif: " + active.join(", "),
    );
    id = active[0];
  }
  assert(known().includes(id), "ID proyek tidak ditemukan: " + id);
  const p = inside(store, id),
    meta = read(path.join(p, "proyek.json"));
  assert(meta.id === id, "ID proyek berbeda");
  return { p, meta };
}
function show(p) {
  const n = stage(p),
    id = path.basename(p);
  const m = read(path.join(p, "proyek.json"));
  if (m.creative)
    console.log(
      m.creative.mode,
      m.creative.formats.map((f) => f.key).join(", "),
      m.creative.arah,
    );
  if (n === 2 && pending(p, m))
    return console.log(
      id,
      "Tahap 1B • Codex • konsultasi dan keputusan kreatif",
    );
  console.log(
    id,
    n === 7
      ? "Selesai"
      : "Tahap " +
          n +
          " • " +
          stages[n - 1][0] +
          " • " +
          path.join(p, "brief", stages[n - 1][1] + ".md"),
  );
}
function start() {
  const creative = options(args);
  const all = files(inbox);
  const past = known().map((id) => read(path.join(store, id, "proyek.json")));
  let [audio, json] = params;
  assert(params.length <= 2, "Berikan satu audio dan JSON opsional.");
  if (!audio) {
    const candidates = all
      .filter((name) =>
        /\.(wav|mp3|m4a|flac|ogg|opus|aac|mp4|mov|webm|mkv)$/i.test(name),
      )
      .map((name) => path.join(inbox, name))
      .filter((f) => has("baru") || !past.some((m) => m.audioHash === hash(f)));
    assert(
      candidates.length === 1,
      "Perlu satu audio baru di PROJECTS/MASUK atau sebut jalur. Kandidat: " +
        candidates.join(", "),
    );
    audio = candidates[0];
  }
  audio = path.resolve(audio);
  const { name, ext, dir } = path.parse(audio);
  assert(
    /^\.[a-z0-9]+$/i.test(ext) &&
      probe(audio).streams.some((s) => s.codec_type === "audio"),
    "Sumber tidak memiliki trek audio",
  );
  if (!json && !has("tanpa-json")) {
    const match = files(dir).find(
      (x) => x.toLowerCase() === (name + ".json").toLowerCase(),
    );
    if (match) json = path.join(dir, match);
    else if (dir === inbox) {
      const choices = all.filter(
        (x) =>
          x.toLowerCase().endsWith(".json") &&
          !past.some((m) => m.motionHash === hash(path.join(inbox, x))),
      );
      assert(
        choices.length < 2,
        "Beberapa JSON tersedia. Pasangkan dengan nama audio atau sebut jalur.",
      );
      if (choices.length === 1) json = path.join(dir, choices[0]);
    }
  }
  assert(!(json && has("tanpa-json")), "Pilih salah satu mode JSON");
  if (json) {
    const value = read(json);
    assert(
      value && typeof value === "object",
      "JSON harus berupa objek atau larik",
    );
  }
  const audioHash = hash(audio),
    motionHash = json ? hash(json) : null;
  const prev = past.find(
    (m) =>
      m.audioHash === audioHash &&
      m.motionHash === motionHash &&
      m.sync === has("sinkron") &&
      JSON.stringify(m.creative) === JSON.stringify(creative),
  );
  if (prev && !has("baru")) {
    console.log("Sudah ada. Gunakan --baru untuk revisi.");
    return get(prev.id);
  }
  const settings = cfg(),
    libs = snapshot({
      ...settings,
      rujukan: [...settings.rujukan, "pipeline/kreatif.mjs"],
    });
  const id = (has("uji") ? "uji-" : "") + slug(name) + "-" + uid();
  const p = inside(store, id);
  fs.mkdirSync(p);
  for (const d of [
    "input",
    "brief",
    "audio",
    "transcript",
    "storyboard",
    "assets",
    "preview",
    "review",
    "final",
    "handoff",
    "lab",
    "analysis",
    "consultation",
  ])
    fs.mkdirSync(path.join(p, d));
  const inputs = {};
  function keep(src, rel) {
    const dest = inside(p, rel);
    fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL);
    inputs[rel] = hash(dest);
  }
  const source = "input/narasi" + ext.toLowerCase();
  keep(audio, source);
  if (json) keep(json, "input/motion.json");
  for (const f of [
    "MASTER-PROMPT.md",
    "KREATIF.md",
    "SARAN-AI.md",
    "QUALITY-STANDARD.md",
    "PRODUCTION-PIPELINE.md",
    "INOVASI/stabil.json",
    ...stages.map((s) => "PROMPTS/" + s[1] + ".md"),
  ])
    keep(path.join(root, f), "brief/" + path.basename(f));
  write(inside(p, "brief/arah.json"), creative);
  inputs["brief/arah.json"] = hash(inside(p, "brief/arah.json"));
  const meta = {
    creative,
    id,
    created: new Date().toISOString(),
    original: path.basename(audio),
    audio: source,
    audioHash,
    motion: json ? path.basename(json) : null,
    motionHash,
    sync: has("sinkron"),
    wide: creative.formats[0].width > creative.formats[0].height,
    settings: {
      ...settings.standar,
      width: creative.formats[0].width,
      height: creative.formats[0].height,
    },
    version: settings.versi,
    libraries: libs,
    inputs,
  };
  write(path.join(p, "proyek.json"), meta);
  write(
    path.join(p, "MULAI.md"),
    [
      "# " + id,
      "Baca brief/KREATIF.md dan brief/arah.json. Tahap 1B sebelum storyboard. Gunakan consultation/keputusan-kreatif.json sejak tahap 2.",
      "",
      "Baca brief/MASTER-PROMPT.md dan brief/PRODUCTION-PIPELINE.md. Gunakan salinan brief di sini untuk tahap aktif.",
      "",
      ...stages.map(
        ([owner, prompt, ...need], i) =>
          i +
          1 +
          ". " +
          owner +
          " • [" +
          prompt +
          "](brief/" +
          prompt +
          ".md) → " +
          [...need, ...outputs(meta, i + 1)].join(", "),
      ),
      "",
      "Acuan waktu adalah audio/final.wav. Periksa handoff untuk hasil yang sudah diserahkan.",
    ].join("\n"),
  );
  return { p, meta };
}
async function run() {
  for (const opt of args.filter((s) => s.startsWith("--")))
    assert(
      [
        "--uji",
        "--baru",
        "--sinkron",
        "--lebar",
        "--tanpa-json",
        "--siapkan",
      ].includes(opt) ||
        (command === "mulai" && /^--(arahan|format|mode)=/.test(opt)) ||
        (command === "pilih" && opt === "--otomatis"),
      "Opsi tidak dikenal " + opt,
    );
  fs.mkdirSync(store, { recursive: true });
  if (command === "status") {
    if (params[0]) show(get(params[0]).p);
    else if (!known().length)
      console.log("Belum ada proyek. Masukkan audio ke PROJECTS/MASUK.");
    else known().forEach((id) => show(path.join(store, id)));
    return;
  }
  if (command === "coba") {
    assert(params[0], "Beri nama inovasi");
    const id = slug(params[0]) + "-" + uid(),
      lab = path.join(
        has("uji") ? store : path.join(root, "INOVASI"),
        "lab-" + id,
      );
    fs.mkdirSync(lab);
    write(path.join(lab, "baseline.json"), cfg());
    fs.copyFileSync(
      path.join(root, "INOVASI/UJI.md"),
      path.join(lab, "hasil.md"),
      fs.constants.COPYFILE_EXCL,
    );
    console.log(
      "Eksperimen terpisah",
      lab,
      "Kode percobaan di renungan/src/experiments/" + id,
    );
    return;
  }
  assert(
    [
      "mulai",
      "audio",
      "cek",
      "serah",
      "lanjut",
      "pilih",
      "saran",
      "dashboard",
    ].includes(command),
    "Gunakan mulai, audio, lanjut, cek, serah, status, dashboard, pilih, saran atau coba",
  );
  if (command !== "mulai") assert(!has("lebar"), "--lebar hanya saat mulai");
  const { p, meta } = command === "mulai" ? start() : get(params[0]);
  if (!["dashboard", "serah", "pilih"].includes(command)) show(p);
  const n = verify(p, meta);
  verifyCreative(p, meta, n);
  if (command === "dashboard") return report(p, meta, n, has("uji"));
  if (command === "saran") {
    assert(
      meta.creative && n >= 2,
      "Selesaikan tahap 1 episode kreatif dahulu",
    );
    console.log(advice(p, meta));
    return;
  }
  if (command === "pilih") {
    assert(
      n === 2 && pending(p, meta),
      "Keputusan sudah ada atau belum waktunya",
    );
    decide(p, meta, params.slice(1).join(" "), has("otomatis"));
    report(p, meta, n, has("uji"), true);
    return;
  }
  if (n === 2 && pending(p, meta)) {
    assert(
      ["lanjut", "mulai"].includes(command),
      "Selesaikan konsultasi 1B dahulu",
    );
    console.log(
      advice(p, meta),
      fs.readFileSync(inside(p, "brief/KREATIF.md"), "utf8"),
    );
    return;
  }
  if (meta.creative && n >= 2)
    console.log(read(inside(p, "consultation/keputusan-kreatif.json")).pilihan);
  if (command === "mulai" || command === "audio") {
    if (n === 1 && !has("siapkan")) await prepare(p, meta);
    else if (n !== 1 && command === "audio")
      throw Error("Audio sudah diserahkan. Gunakan revisi.");
    return;
  }
  if (n === 7) return;
  const [owner, prompt] = stages[n - 1];
  if (command === "lanjut") {
    console.log(fs.readFileSync(path.join(p, "brief", prompt + ".md"), "utf8"));
    return;
  }
  if (command === "serah")
    assert(Number(params[1]) === n, "Nomor tahap tidak cocok");
  const output = checkStage(p, n, meta);
  if (command === "cek") {
    console.log("Pemeriksaan struktur lulus");
    return;
  }
  const note = params.slice(2).join(" ").trim();
  assert(note, "Tuliskan catatan hasil, uji dan kekurangan.");
  write(path.join(p, "handoff", n + ".json"), {
    stage: n,
    role: owner,
    at: new Date().toISOString(),
    note,
    files: output,
  });
  if (n === 1 && meta.creative)
    console.log("Prompt siap salin", advice(p, meta));
  report(p, meta, n + 1, has("uji"), true);
}
run().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

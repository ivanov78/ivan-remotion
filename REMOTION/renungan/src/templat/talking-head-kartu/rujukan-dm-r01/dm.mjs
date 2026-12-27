// dm-r01: Dashboard merah. Pakai (dari REMOTION/renungan):
//   node src/produksi/dashboard-merah/dm-r01/dm.mjs siapkan          salin video, bangun kata.json dan cues.json (hanya ilustrasi yang berkasnya ada)
//   node src/produksi/dashboard-merah/dm-r01/dm.mjs still 120 900    bingkai diam -> out/fb-pro/still/
//   node src/produksi/dashboard-merah/dm-r01/dm.mjs render [--cuplikan DETIK]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, "../../../..");
const root = path.resolve(app, "../..");
const IN = path.join(root, "PROJECTS", "MASUK", "dashboardmerah");
const pub = path.join(app, "public/produksi/dashboard-merah");
const [cmd, ...args] = process.argv.slice(2);
const OFF = 550;

// Jadwal ilustrasi (detik video asli). Berkas dicari di IN/ilus/<id>.png atau .svg
const ILUS = [
  { id: "penonton-suka", a: 33.2, b: 41.8, label: "Disukai penonton" },
  { id: "mesin-algoritma", a: 66.4, b: 75.6, label: "Ada algoritma" },
  { id: "gembok-terbuka", a: 114.2, b: 124.8, label: "Konten yang memikat" },
];

if (cmd === "siapkan") {
  fs.mkdirSync(path.join(pub, "ilus"), { recursive: true });
  // potong 0,55-130,2 dtk, perbesar 478x850 ke 1080x1920, pasang suara bersih
  const romo = path.join(pub, "romo.mp4");
  if (!fs.existsSync(romo)) {
    const m = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", "0.55", "-to", "130.2", "-i", path.join(IN, "dashboard-merah.mp4"), "-ss", "0.55", "-to", "130.2", "-i", path.join(root, "OUTPUT-REMOTION/dashboardmerah/suara-bersih.wav"), "-map", "0:v", "-map", "1:a",
      "-vf", "scale=1080:1920:flags=lanczos:force_original_aspect_ratio=increase,crop=1080:1920,unsharp=5:5:0.7:5:5:0,eq=contrast=1.04:saturation=1.06,fps=30",
      "-af", "afade=t=in:d=0.08,afade=t=out:st=129.3:d=0.35,alimiter=limit=0.8:level=disabled", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", romo], { stdio: "inherit" });
    if (m.status !== 0) throw new Error("potong gagal");
  }
  const asli = JSON.parse(fs.readFileSync(path.join(IN, "transkrip-kata-asli.json"), "utf8"));
  const kata = asli
    .filter((w) => w.a >= 0)
    .map((w) => ({ t: w.t, a: Math.max(0, w.a - OFF), b: Math.max(0, w.b - OFF) }));
  // kata pembuka: suara pertama baru muncul di detik 0,8 video asli; Whisper mencatatnya terlalu dini
  for (let i = 0; i < 4; i++) {
    kata[i].a = 250 + i * 420;
    kata[i].b = kata[i].a + 400;
  }
  fs.writeFileSync(path.join(here, "kata.json"), JSON.stringify(kata));
  const ilus = [];
  for (const x of ILUS) {
    const f = ["png", "svg"].map((e) => x.id + "." + e).find((n) => fs.existsSync(path.join(IN, "ilus", n)));
    if (!f) continue;
    fs.copyFileSync(path.join(IN, "ilus", f), path.join(pub, "ilus", f));
    ilus.push(x.a ? { ...x, file: f } : { id: x.id, file: f });
  }
  fs.writeFileSync(path.join(here, "cues.json"), JSON.stringify({ ilus }, null, 1));
  console.log("Siap. kata:", kata.length, "| ilustrasi ada:", ilus.map((x) => x.id).join(", ") || "(belum ada)");
} else if (cmd === "still" || cmd === "render") {
  const slim = path.join(app, "out", ".public-dashboard-merah");
  fs.rmSync(slim, { recursive: true, force: true });
  fs.mkdirSync(path.join(slim, "produksi"), { recursive: true });
  fs.symlinkSync(pub, path.join(slim, "produksi", "dashboard-merah"), "junction");
  const entry = path.join("src/produksi/dashboard-merah/dm-r01/entry.tsx");
  const out = path.join(app, "out", "dashboard-merah");
  fs.mkdirSync(path.join(out, "still"), { recursive: true });
  const run = (a) => spawnSync("npx", a, { cwd: app, stdio: "inherit", shell: process.platform === "win32" });
  if (cmd === "still") {
    for (const f of args) {
      const r = run(["remotion", "still", entry, "Episode", path.join(out, "still", "f" + String(f).padStart(5, "0") + ".png"), "--frame=" + f, "--scale=0.5", "--public-dir=" + slim]);
      if (r.status !== 0) throw new Error("still gagal " + f);
    }
  } else {
    const ci = args.indexOf("--cuplikan");
    const cup = ci >= 0 ? +args[ci + 1] : 0;
    const hasil = path.join(out, cup ? `dm-r01-cuplikan${cup}.mp4` : "dm-r01.mp4");
    const ra = ["remotion", "render", entry, "Episode", hasil, "--concurrency=6", "--gl=angle", "--public-dir=" + slim];
    if (cup) ra.push("--frames=0-" + cup * 30);
    let r = run(ra);
    if (r.status !== 0) r = run(ra.filter((x) => x !== "--gl=angle").map((x) => (x === "--concurrency=6" ? "--concurrency=4" : x)));
    if (r.status !== 0) throw new Error("Render gagal");
    console.log("Hasil:", path.relative(root, hasil));
  }
} else if (cmd === "sfx") {
  // SFX lembut (-38 LUFS, lowpass 4,5 kHz) di tiap pergantian kartu/ilustrasi: "sapuan" saat masuk dan keluar.
  const out = path.join(app, "out", "dashboard-merah");
  const polos = path.join(out, "dm-r01-tanpa-sfx.mp4");
  if (!fs.existsSync(polos)) fs.copyFileSync(path.join(out, "dm-r01.mp4"), polos);
  const hasil = path.join(out, "dm-r01-sfx.mp4");
  const cfg = JSON.parse(fs.readFileSync(path.join(app, "src/templat/tokoh-hidup/aturan-sfx.json"), "utf8"));
  const reg = JSON.parse(fs.readFileSync(path.join(app, "src/audio/registry.json"), "utf8"));
  const cues = JSON.parse(fs.readFileSync(path.join(here, "cues.json"), "utf8"));
  const kartu = [[6.2, 17.8], [21.5, 29.0], [53.0, 66.2]];
  const iv = [...kartu, ...cues.ilus.filter((x) => x.a).map((x) => [x.a, x.b])].sort((p, q) => p[0] - q[0]);
  const at = [];
  iv.forEach(([a, b], i) => {
    at.push(a);
    if (!iv.some(([a2]) => Math.abs(a2 - b) < 0.3)) at.push(b); // pergantian langsung (kartu->kartu) cukup satu bunyi
  });
  const sfx = [...new Set(at)].map((s) => ({ id: cfg.ganti.id, at: Math.round(s * 1000 - OFF + cfg.ganti.offset), dur: cfg.ganti.dur }));
  const a = ["-v", "error", "-y", "-i", polos];
  sfx.forEach(() => a.push("-i", path.join(app, "public/audio-v1/sfx", cfg.ganti.id + ".wav")));
  const f = [];
  sfx.forEach((x, i) => {
    const d = x.dur / 1000;
    const vol = Math.pow(10, (cfg.targetLufs - reg[x.id].lufs) / 20);
    f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=${cfg.fadeMasukDetik},afade=t=out:st=${Math.max(0.02, d - cfg.fadeKeluarDetik)}:d=${Math.min(cfg.fadeKeluarDetik, d - 0.02)},volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[s${i}]`);
  });
  f.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo[n]`);
  f.push(`[n]${sfx.map((_, i) => `[s${i}]`).join("")}amix=inputs=${sfx.length + 1}:normalize=0:duration=first,volume=1.2dB,alimiter=limit=0.8:level=disabled[a]`);
  a.push("-filter_complex", f.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", hasil);
  const m = spawnSync("ffmpeg", a, { encoding: "utf8" });
  if (m.status !== 0) throw new Error("Campur SFX gagal: " + m.stderr.slice(0, 600));
  console.log("Hasil:", path.relative(root, hasil), "| bunyi:", sfx.length, "pada detik (potongan):", sfx.map((x) => (x.at / 1000).toFixed(1)).join(" "));
} else console.error("Pakai: dm.mjs siapkan | still FRAME... | render [--cuplikan DETIK] | sfx");

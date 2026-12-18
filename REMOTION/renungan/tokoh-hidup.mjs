// Templat baku "Tokoh Hidup" (tokoh kartun PNG transparan, tanpa latar bergambar, animasi halus). Pakai:
//   node REMOTION/renungan/tokoh-hidup.mjs ID [--rev th-r01] [--render] [--cuplikan DETIK] [--atur-ulang] [--kartun FOLDER]
// Butuh keluaran tahap 1 (transcript/kata.json, audio/final.wav, audio/duck.json) dan PNG transparan di PROJECTS/ID/kartun.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const T = path.join(here, "src/templat/tokoh-hidup");
const args = process.argv.slice(2);
const val = ["--rev", "--cuplikan", "--kartun"];
const id = args.find((a, i) => !a.startsWith("--") && !(i && val.includes(args[i - 1])));
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const flag = (n) => args.includes(n);
if (!id) {
  console.error("Pakai: node REMOTION/renungan/tokoh-hidup.mjs ID [--rev th-r01] [--render] [--cuplikan DETIK] [--atur-ulang] [--kartun FOLDER]");
  process.exit(1);
}
const rev = opt("--rev", "th-r01");
const P = path.join(root, "PROJECTS", id);
const kartunDir = path.resolve(opt("--kartun", path.join(P, "kartun")));
const must = (p) => {
  if (!fs.existsSync(p)) throw new Error("Belum ada " + path.relative(root, p));
  return p;
};
const json = (p) => JSON.parse(fs.readFileSync(must(p), "utf8"));
const wr = (p, s) => (fs.mkdirSync(path.dirname(p), { recursive: true }), fs.writeFileSync(p, typeof s === "string" ? s : JSON.stringify(s, null, 1)));
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: "utf8", shell: process.platform === "win32" && cmd === "npx", ...o });

const kata = json(path.join(P, "transcript/kata.json"));
const duck = json(path.join(P, "audio/duck.json"));
const final = must(path.join(P, "audio/final.wav"));
must(kartunDir);
const koreksi = { ...json(path.join(here, "src/templat/lukisan-hidup/koreksi-kata.json")) };
const words = kata.map((w) => {
  let t = w.text.trim();
  const m = t.match(/^([A-Za-z]+)(.*)$/);
  if (m && koreksi[m[1].toLowerCase()]) t = koreksi[m[1].toLowerCase()] + m[2];
  return { t, startMs: w.startMs, endMs: w.endMs };
});

// 1. siapkan gambar: potong ke kotak isi (alpha), kecilkan, simpan di public/produksi/ID/kartun
const pub = path.join(here, "public/produksi", id);
const outImg = path.join(pub, "kartun");
fs.mkdirSync(outImg, { recursive: true });
const py = `
import sys, json, glob, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
res = {}
for f in sorted(glob.glob(os.path.join(src, "*.png"))):
    im = Image.open(f).convert("RGBA")
    W, H = im.size
    bb = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bb: continue
    c = im.crop(bb)
    c.thumbnail((1100, 1100), Image.LANCZOS)
    c.save(os.path.join(dst, os.path.basename(f)))
    res[os.path.basename(f)] = {"w": c.size[0], "h": c.size[1], "tepiBawah": bb[3] >= H - 4}
print(json.dumps(res))
`;
const pr = run("python", ["-I", "-c", py, kartunDir, outImg]);
if (pr.status !== 0) throw new Error("Pemrosesan gambar gagal (butuh Python + Pillow): " + (pr.stderr || "").slice(0, 300));
const info = JSON.parse(pr.stdout);
const files = Object.keys(info);
if (!files.length) throw new Error("Tidak ada PNG transparan di " + kartunDir);
const jenisDari = (f) => {
  const i = info[f];
  if (i.h / i.w >= 1.25) return i.tepiBawah ? "separuh" : "tokoh";
  return i.tepiBawah && i.h / i.w >= 0.9 ? "separuh" : "benda";
};

// 2. adegan: bagi narasi per kalimat menjadi sebanyak gambar (boleh disetel tangan di adegan.json)
const ap = path.join(P, "tokoh-hidup/adegan.json");
if (!fs.existsSync(ap) || flag("--atur-ulang")) {
  const sentences = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (/[.?!]["”']?$/.test(w.t)) (sentences.push(cur), (cur = []));
  }
  if (cur.length) sentences.push(cur);
  const n = Math.min(files.length, sentences.length);
  const starts = [0];
  for (let k = 1; k < n; k++) {
    const target = (duck.durationMs * k) / n;
    let best = -1;
    for (let s = 1; s < sentences.length; s++) {
      const st = sentences[s][0].startMs;
      if (starts.includes(st)) continue;
      if (best < 0 || Math.abs(st - target) < Math.abs(best - target)) best = st;
    }
    if (best >= 0) starts.push(best);
  }
  starts.sort((a, b) => a - b);
  const adegan = starts.map((startMs, i) => ({ file: files[i], jenis: jenisDari(files[i]), balik: false, startMs }));
  wr(ap, {
    catatan: ["Dibuat otomatis: satu gambar per bagian narasi, urutan nama berkas.", "Boleh disetel: file, jenis (tokoh | separuh | benda), balik (cermin), startMs.", "--atur-ulang menimpa berkas ini."],
    warna: { latar: "#F3E7D0", latar2: "#FFF8EA", teks: "#2B1D2C", aksen: "#B8432F" },
    adegan,
  });
  console.log("adegan.json dibuat:", path.relative(root, ap), "|", adegan.length, "adegan dari", files.length, "gambar");
  if (files.length > adegan.length) console.log("Gambar tak terpakai:", files.slice(adegan.length).join(", "));
}
const cfg0 = json(ap);
const chunk = (ws) => {
  const out = [];
  let c = [];
  for (const w of ws) {
    c.push(w);
    if (c.length >= 5 || /[,.?!]["”']?$/.test(w.t)) (out.push(c), (c = []));
  }
  if (c.length) out.push(c);
  const merged = [];
  for (const x of out) {
    const q = merged[merged.length - 1];
    if (q && x.length <= 2 && q.length < 5) q.push(...x);
    else merged.push(x);
  }
  const tekanSet = new Set((cfg0.tekan ?? []).map((x) => x.toLowerCase()));
  return merged.map((c2, i, all) => ({
    startMs: c2[0].startMs,
    endMs: all[i + 1] ? all[i + 1][0].startMs : c2[c2.length - 1].endMs + 200,
    kata: c2.map((w) => ({ t: w.t, startMs: w.startMs, endMs: w.endMs, ...(tekanSet.has(w.t.toLowerCase().replace(/[^a-z]/g, "")) ? { tekan: true } : {}) })),
  }));
};
// batas adegan dirapatkan ke awal kalimat terdekat (agar kata pertama kalimat tidak jatuh ke adegan sebelumnya)
const awal = words.map((w, i) => i).filter((i) => i === 0 || /[.?!]["”']?$/.test(words[i - 1].t));
const snapIdx = (ms) => awal.reduce((b, i) => (Math.abs(words[i].startMs - ms) < Math.abs(words[b].startMs - ms) ? i : b), awal[0]);
const idx = cfg0.adegan.map((a, i) => (i === 0 ? 0 : snapIdx(a.startMs)));
const batas = idx.map((k, i) => (i === 0 ? 0 : Math.min(words[k].startMs, words[k - 1].endMs)));
const adegan = cfg0.adegan.map((a0, i, all) => {
  const a = { ...a0, startMs: batas[i] };
  const endMs = all[i + 1] ? batas[i + 1] : duck.durationMs;
  const ws = words.slice(idx[i], all[i + 1] ? idx[i + 1] : words.length);
  const i0 = a.file ? info[a.file] : null;
  if (a.file && !i0) throw new Error("Gambar tidak ada di folder kartun: " + a.file);
  // benda SVG bergerak: teks berkas dibaca dari PROJECTS/ID/svg, tinggi dihitung dari viewBox
  const benda = (a.benda ?? []).map((b) => {
    const sp = path.join(P, "svg", b.file);
    const svg = fs.readFileSync(must(sp), "utf8").trim();
    const vb = svg.match(/viewBox="([\d.\s-]+)"/)[1].split(/\s+/).map(Number);
    return { ...b, svg, h: Math.round(((b.w * vb[3]) / vb[2]) * 10) / 10 };
  });
  return {
    id: "a" + String(i + 1).padStart(2, "0"),
    startMs: i === 0 ? 0 : a.startMs,
    endMs,
    ...(i0 ? { gambar: { file: a.file, w: i0.w, h: i0.h, jenis: a.jenis } } : {}),
    balik: !!a.balik,
    ...(a.palet !== undefined ? { palet: a.palet } : {}),
    ...(a.transisi ? { transisi: a.transisi } : {}),
    ...(benda.length ? { benda } : {}),
    ...(a.efek ? { efek: a.efek } : {}),
    potong: chunk(ws),
  };
});

// 3. data.json, entry.tsx, aset
const data = { id, rev, durationMs: duck.durationMs, closingFrames: cfg0.penutup ? 165 : 45, ...(cfg0.penutup ? { penutup: cfg0.penutup } : {}), teks: cfg0.teks ?? "caption", warna: cfg0.warna, adegan };
const src = path.join(here, "src/produksi", id, rev);
wr(path.join(src, "data.json"), data);
wr(
  path.join(src, "entry.tsx"),
  `import { Composition, registerRoot } from "remotion";
import { TokohHidup, FPS, durasi, type Data } from "../../../templat/tokoh-hidup/Episode";
import raw from "./data.json";

const data = raw as unknown as Data;

registerRoot(() => (
  <Composition
    id="Episode"
    component={TokohHidup}
    defaultProps={{ data }}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={durasi(data)}
  />
));
`,
);
fs.copyFileSync(final, path.join(pub, "narasi.wav"));
fs.mkdirSync(path.join(pub, rev), { recursive: true });
fs.copyFileSync(path.join(T, "Lora.woff2"), path.join(pub, rev, "Lora.woff2"));
fs.copyFileSync(path.join(T, "lora-OFL.txt"), path.join(pub, rev, "lora-OFL.txt"));
console.log("Siap:", path.relative(root, src), "| adegan", adegan.length);

// 4. SFX lembut tiap ganti adegan
const cfg = json(path.join(T, "aturan-sfx.json"));
const sfx = adegan.slice(1).map((a) => ({ id: cfg.ganti.id, at: Math.max(0, a.startMs + cfg.ganti.offset), dur: cfg.ganti.dur }));
// kilau lembut pada kata penting, paling banyak satu per adegan dan berjarak minimal 6 detik
let akhirKilau = -1e9;
for (const a of adegan)
  for (const p of a.potong) {
    const k = p.kata.find((x) => x.tekan);
    if (k && cfg.tekan && k.startMs - akhirKilau >= cfg.tekan.jarakMs) {
      sfx.push({ id: cfg.tekan.id, at: k.startMs + cfg.tekan.offset, dur: cfg.tekan.dur });
      akhirKilau = k.startMs;
      break;
    }
  }
if (cfg0.penutup && cfg.tekan) sfx.push({ id: cfg.tekan.id, at: duck.durationMs + 1100, dur: cfg.tekan.dur });
sfx.sort((x, y) => x.at - y.at);
// lapisan bunyi latar (misalnya hujan tipis): diulang, lebih pelan dari SFX biasa, memudar masuk dan keluar
const latarSfx = (cfg0.sfxLatar ?? []).map((l) => ({ id: l.id, at: l.dariMs, dur: l.keMs - l.dariMs, lufs: Math.min(l.lufs ?? -40, cfg.targetLufs) }));

if (flag("--render")) {
  const cup = opt("--cuplikan", null);
  const out = path.join(here, "out", id);
  fs.mkdirSync(out, { recursive: true });
  const nama = "tokoh-hidup-" + rev + (cup ? "-cuplikan" + cup : "");
  const bisu = path.join(out, nama + "-tanpa-sfx.mp4");
  const hasil = path.join(out, nama + ".mp4");
  const ra = ["remotion", "render", path.join("src/produksi", id, rev, "entry.tsx"), "Episode", bisu, "--concurrency=4"];
  if (cup) ra.push("--frames=0-" + Math.round(+cup * 30));
  console.log("Render video…");
  const r = run("npx", ra, { cwd: here, stdio: "inherit" });
  if (r.status !== 0) throw new Error("Render gagal");
  const reg = json(path.join(here, "src/audio/registry.json"));
  const total = (duck.durationMs / 1000 + (cfg0.penutup ? 5.5 : 1.5)).toFixed(2);
  const a = ["-v", "error", "-y", "-i", final];
  sfx.forEach((x) => a.push("-i", path.join(here, "public/audio-v1/sfx", x.id + ".wav")));
  latarSfx.forEach((x) => a.push("-stream_loop", "-1", "-i", path.join(here, "public/audio-v1/sfx", x.id + ".wav")));
  const f = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${total}[n]`];
  latarSfx.forEach((x, i) => {
    const d = x.dur / 1000;
    const vol = Math.pow(10, (x.lufs - reg[x.id].lufs) / 20);
    f.push(`[${sfx.length + 1 + i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=1.5,afade=t=out:st=${Math.max(0.1, d - 2)}:d=1.9,volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[l${i}]`);
  });
  sfx.forEach((x, i) => {
    const d = x.dur / 1000;
    const vol = Math.pow(10, (cfg.targetLufs - reg[x.id].lufs) / 20);
    f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=${cfg.fadeMasukDetik},afade=t=out:st=${Math.max(0.02, d - cfg.fadeKeluarDetik)}:d=${Math.min(cfg.fadeKeluarDetik, d - 0.02)},volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[s${i}]`);
  });
  const semua = [...sfx.map((_, i) => `[s${i}]`), ...latarSfx.map((_, i) => `[l${i}]`)];
  f.push(semua.length ? `[n]${semua.join("")}amix=inputs=${semua.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]` : `[n]anull[a]`);
  a.push("-i", bisu, "-filter_complex", f.join(";"), "-map", `${semua.length + 1}:v`, "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", hasil);
  const m = run("ffmpeg", a);
  if (m.status !== 0) throw new Error("Campur SFX gagal: " + m.stderr.slice(0, 400));
  console.log("Hasil:", path.relative(root, hasil), "| efek suara", sfx.length, "| latar", latarSfx.length);
}

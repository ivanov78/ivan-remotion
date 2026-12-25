// Templat baku "Lukisan Hidup". Pakai:
//   node REMOTION/renungan/lukisan-hidup.mjs ID [--rev r01] [--render] [--atur-ulang]
// Membaca PROJECTS/ID (storyboard, kata, audio, gambar), menyusun data.json, merender, mencampur SFX, mengukur level.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const T = path.join(here, "src/templat/lukisan-hidup");
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const flag = (n) => args.includes(n);
if (!id) {
  console.error("Pakai: node REMOTION/renungan/lukisan-hidup.mjs ID [--rev r01] [--render] [--atur-ulang]");
  process.exit(1);
}
const rev = opt("--rev", "r01");
const P = path.join(root, "PROJECTS", id);
const must = (p) => {
  if (!fs.existsSync(p)) throw new Error("Belum ada " + path.relative(root, p));
  return p;
};
const json = (p) => JSON.parse(fs.readFileSync(must(p), "utf8"));
const wr = (p, s) => (fs.mkdirSync(path.dirname(p), { recursive: true }), fs.writeFileSync(p, typeof s === "string" ? s : JSON.stringify(s, null, 1)));
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: "utf8", shell: process.platform === "win32" && cmd === "npx", ...o });

// 1. bahan
const sb = json(path.join(P, "storyboard/storyboard.json")).scenes;
const kata = json(path.join(P, "transcript/kata.json"));
const duck = json(path.join(P, "audio/duck.json"));
const final = must(path.join(P, "audio/final.wav"));
const koreksi = { ...json(path.join(T, "koreksi-kata.json")), ...(fs.existsSync(path.join(P, "lukisan-hidup/koreksi.json")) ? json(path.join(P, "lukisan-hidup/koreksi.json")) : {}) };
const scenes = sb.map((s) => ({ id: s.id, startMs: s.startMs, endMs: s.endMs, teks: s.teks ?? [] }));

// 2. caption: perbaiki salah dengar, lewati kata judul, pecah seimbang (maks 6 kata)
const judulKata = (scenes.find((s) => s.teks.length)?.teks[0] ?? "").split(/\s+/).filter(Boolean).length;
const words = kata
  .map((w) => {
    let t = w.text.trim();
    const m = t.match(/^([A-Za-z]+)(.*)$/);
    if (m && koreksi[m[1].toLowerCase()]) t = koreksi[m[1].toLowerCase()] + m[2];
    return { t, s: w.startMs, e: w.endMs };
  })
  .slice(judulKata);
let clauses = [];
let cur = [];
for (const w of words) {
  cur.push(w);
  if (/[,.?!]$/.test(w.t)) (clauses.push(cur), (cur = []));
}
if (cur.length) clauses.push(cur);
const merged = [];
for (const c of clauses) {
  const p = merged[merged.length - 1];
  const open = p && !/[.?!]$/.test(p[p.length - 1].t);
  if (p && open && (c.length <= 2 || p.length <= 2)) p.push(...c);
  else merged.push(c);
}
const parts = [];
for (const c of merged) {
  const n = Math.ceil(c.length / 6);
  const sz = Math.ceil(c.length / n);
  for (let i = 0; i < c.length; i += sz) parts.push(c.slice(i, i + sz));
}
const captions = parts.map((c) => ({ text: c.map((w) => w.t).join(" "), startMs: c[0].s, endMs: c[c.length - 1].e }));
captions.forEach((c, i) => {
  const n = captions[i + 1];
  c.endMs = n && n.startMs - c.endMs < 700 ? n.startMs : c.endMs + 250;
});

// 3. gerak.json (otomatis sekali, lalu boleh disetel tangan)
const gp = path.join(P, "lukisan-hidup/gerak.json");
if (!fs.existsSync(gp) || flag("--atur-ulang")) {
  const txt = (s) => ((s.visual ?? "") + " " + (s.narasi ?? "") + " " + (s.kamera ?? "") + " " + (s.pemicu ?? "")).toLowerCase();
  const cam = {};
  sb.forEach((s, i) => {
    const k = (s.kamera ?? "").toLowerCase();
    cam[s.id] = /mundur|menjauh|membuka ruang/.test(k) ? [1.15, 1.0, 0, 0, 0, 0]
      : /turun/.test(k) ? [1.12, 1.12, 0, 0, 3, -3]
      : /naik/.test(k) ? [1.12, 1.12, 0, 0, -3, 3]
      : /geser|pan |mengikuti|samping/.test(k) ? [1.1, 1.1, 2, -2, 0, 0]
      : /mendekat|detail|zoom/.test(k) ? [1.0, 1.12, 0, 0, 0, 0]
      : i % 2 ? [1.08, 1.0, 0, 0, 0, 0] : [1.0, 1.08, 0, 0, 0, 0];
  });
  // deteksi bunga (kuning) dari gambar lewat ffmpeg, tanpa pustaka tambahan
  const sway = {};
  for (const s of sb) {
    const png = path.join(P, "assets", s.id + ".png");
    if (!fs.existsSync(png)) continue;
    const r = run("ffmpeg", ["-v", "error", "-i", png, "-vf", "scale=180:320", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { encoding: "buffer", maxBuffer: 1 << 28 });
    const b = r.stdout;
    if (!b || b.length < 180 * 320 * 3) continue;
    const pts = new Set();
    for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) {
      const o = (y * 180 + x) * 3;
      if (b[o] > 220 && b[o + 1] > 165 && b[o + 1] < 228 && b[o + 2] < 115) pts.add(y * 180 + x);
    }
    const seen = new Set();
    const comps = [];
    for (const p0 of pts) {
      if (seen.has(p0)) continue;
      const st = [p0];
      seen.add(p0);
      const c = [];
      while (st.length) {
        const q = st.pop();
        c.push(q);
        const qx = q % 180, qy = (q / 180) | 0;
        for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= 180 || ny >= 320) continue;
          const t = ny * 180 + nx;
          if (pts.has(t) && !seen.has(t)) (seen.add(t), st.push(t));
        }
      }
      if (c.length < 12) continue;
      const xs = c.map((q) => q % 180), ys = c.map((q) => (q / 180) | 0);
      const x0 = Math.min(...xs) * 6, x1 = Math.max(...xs) * 6, y0 = Math.min(...ys) * 6, y1 = Math.max(...ys) * 6;
      if (Math.max(x1 - x0, y1 - y0) > 200) continue; // buang kulit/objek besar
      comps.push({ n: c.length, cx: Math.round((x0 + x1) / 2), top: y0 - 25, base: Math.min(1900, y1 + Math.max(120, Math.round(2.4 * (y1 - y0)))) });
    }
    comps.sort((a, b2) => b2.n - a.n);
    if (comps.length) sway[s.id] = comps.slice(0, 5).map(({ cx, top, base }) => ({ cx, top, base }));
  }
  // efek
  const efek = {};
  const catatan = [];
  sb.forEach((s, i) => {
    const t = txt(s);
    const l = [];
    const angin = /angin|tertiup|benih|melayang/.test(t);
    const jatuh = /akar|tanah|sesak|sempit/.test(t);
    l.push({ t: "motes", n: jatuh ? 26 : angin ? 32 : 20, wind: angin ? 4 : 0.5, fall: jatuh, size: jatuh ? 0.8 : 1, seed: i + 1 });
    if (/cahaya|matahari|fajar|mekar|berbunga/.test(t)) l.push({ t: "rays", a: /mekar|berbunga/.test(t) ? 0.5 : 0.35, left: 36 });
    if (/mekar|berbunga/.test(t) && sway[s.id]) l.push({ t: "burst", x: sway[s.id][0].cx, y: sway[s.id][0].top + 70 });
    if (/retak/.test(t) && i === 0) l.push({ t: "crack", x: 570, y: 1000 });
    if (/teh|cangkir|kopi/.test(t)) catatan.push(s.id + ": ada cangkir, tambahkan {t:'steam',x,y} di gerak.json");
    if (/benih/.test(t) && /terbang|melayang|tertiup/.test(t) && fs.existsSync(path.join(P, "assets/benih-berbulu.svg"))) l.push({ t: "seed", file: "benih-berbulu.svg", x0: 1180, y0: -120, x1: 700, y1: 1180 });
    efek[s.id] = l;
  });
  // sfx
  const ar = json(path.join(T, "aturan-sfx.json")).aturan;
  const sfx = [];
  for (const s of sb) {
    const t = txt(s);
    const len = s.endMs - s.startMs;
    for (const a of ar) {
      if (new RegExp(a.cocok).test(t)) {
        sfx.push({ id: a.id, at: s.startMs + a.offset, dur: Math.min(a.dur, len + 3000) });
      }
    }
  }
  sfx.sort((a, b2) => a.at - b2.at);
  wr(gp, { catatan: ["Dibuat otomatis, boleh disetel tangan. --atur-ulang menimpa berkas ini.", ...catatan], cam, sway, efek, sfx });
  console.log("gerak.json dibuat otomatis:", path.relative(root, gp));
  catatan.forEach((c) => console.log("  perlu tangan:", c));
}
const g = json(gp);

// 4. data.json, entry.tsx, aset publik
const closingFrames = g.closingFrames ?? 45;
const data = { id, rev, durationMs: duck.durationMs, closingFrames, scenes, captions: g.captions ?? captions, cam: g.cam, sway: g.sway, efek: g.efek, opsi: g.opsi };
const src = path.join(here, "src/produksi", id, rev);
wr(path.join(src, "data.json"), data);
wr(
  path.join(src, "entry.tsx"),
  `import { Composition, registerRoot } from "remotion";
import { LukisanHidup, FPS, durasi, type Data } from "../../../templat/lukisan-hidup/Episode";
import raw from "./data.json";

const data = raw as unknown as Data;

registerRoot(() => (
  <Composition
    id="Episode"
    component={LukisanHidup}
    defaultProps={{ data }}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={durasi(data)}
  />
));
`,
);
const pub = path.join(here, "public/produksi", id);
fs.mkdirSync(path.join(pub, rev), { recursive: true });
fs.copyFileSync(final, path.join(pub, "narasi.wav"));
for (const s of sb) {
  const f = path.join(P, "assets", s.id + ".png");
  if (fs.existsSync(f)) fs.copyFileSync(f, path.join(pub, rev, s.id + ".png"));
  else console.warn("PERINGATAN: gambar " + s.id + ".png belum ada");
}
for (const l of Object.values(g.opsi?.lapis ?? {})) for (const f of [l.latar, l.lapis]) fs.copyFileSync(must(path.join(P, "assets", f)), path.join(pub, rev, f));
for (const e of Object.values(g.efek).flat()) if (e.t === "seed") fs.copyFileSync(path.join(P, "assets", e.file), path.join(pub, rev, e.file));
fs.copyFileSync(path.join(T, "font/Lora.woff2"), path.join(pub, rev, "Lora.woff2"));
fs.copyFileSync(path.join(T, "font/lora-OFL.txt"), path.join(pub, rev, "lora-OFL.txt"));
console.log("Siap:", path.relative(root, src), "| adegan", scenes.length, "| caption", captions.length, "| sfx", g.sfx.length);

// 5. render + SFX + ukur
if (flag("--render")) {
  const out = path.join(here, "out", id);
  fs.mkdirSync(out, { recursive: true });
  const bisu = path.join(out, "lukisan-hidup-" + rev + "-tanpa-sfx.mp4");
  const hasil = path.join(out, "lukisan-hidup-" + rev + ".mp4");
  console.log("Render video…");
  const r = run("npx", ["remotion", "render", path.join("src/produksi", id, rev, "entry.tsx"), "Episode", bisu, "--concurrency=4"], { cwd: here, stdio: "inherit" });
  if (r.status !== 0) throw new Error("Render gagal");
  const cfg = json(path.join(T, "aturan-sfx.json"));
  const reg = json(path.join(here, "src/audio/registry.json"));
  const total = (duck.durationMs / 1000 + closingFrames / 30).toFixed(2);
  const mix = (only, o) => {
    const a = ["-v", "error", "-y"];
    if (only) a.push("-f", "lavfi", "-t", total, "-i", "anullsrc=r=48000:cl=stereo");
    else a.push("-i", final);
    g.sfx.forEach((x) => a.push("-i", x.file ? path.join(P, x.file) : path.join(here, "public/audio-v1/sfx", x.id + ".wav")));
    const f = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${total}[n]`];
    g.sfx.forEach((x, i) => {
      const d = x.dur / 1000;
      const vol = Math.pow(10, (cfg.targetLufs - (x.lufs ?? reg[x.id].lufs)) / 20) * (x.vol ?? 1);
      f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=${x.fadeIn ?? cfg.fadeMasukDetik},afade=t=out:st=${Math.max(0.05, d - cfg.fadeKeluarDetik)}:d=${Math.min(cfg.fadeKeluarDetik, d - 0.05)},volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[s${i}]`);
    });
    f.push(`[n]${g.sfx.map((_, i) => `[s${i}]`).join("")}amix=inputs=${g.sfx.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]`);
    if (only) a.push("-filter_complex", f.join(";"), "-map", "[a]", o);
    else a.push("-i", bisu, "-filter_complex", f.join(";"), "-map", `${g.sfx.length + 1}:v`, "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", o);
    return run("ffmpeg", a);
  };
  if (g.sfx.length) {
    const m = mix(false, hasil);
    if (m.status !== 0) throw new Error("Campur SFX gagal: " + m.stderr.slice(0, 400));
    const so = path.join(out, "_sfx-saja.wav");
    mix(true, so);
    const lu = (f) => (run("ffmpeg", ["-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop();
    console.log("Narasi", lu(final), "| SFX saja", lu(so), "(patokan baku: SFX sekitar 20 dB di bawah narasi)");
    fs.rmSync(so, { force: true });
  } else fs.copyFileSync(bisu, hasil);
  const tujuan = path.join(P, "preview/preview.mp4");
  fs.mkdirSync(path.dirname(tujuan), { recursive: true });
  try {
    fs.copyFileSync(hasil, tujuan);
    console.log("Disalin ke", path.relative(root, tujuan));
  } catch (e) {
    console.log("Tidak bisa menimpa preview.mp4 (" + e.code + "). Tutup tab video, atau pakai", path.relative(root, hasil));
  }
  console.log("Hasil:", path.relative(root, hasil));
}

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

// 1b. foto asli untuk adegan foto: pakai foto/jernih bila ada, jika tidak foto/asli; simpan JPEG di public/produksi/ID/foto
const fotoDir = path.join(pub, "foto");
fs.mkdirSync(fotoDir, { recursive: true });
const fotoInfo = {};
if (fs.existsSync(path.join(P, "foto"))) {
  const pf = `
import sys, json, glob, os
from PIL import Image
P, dst = sys.argv[1], sys.argv[2]
res = {}
names = set()
for sub in ("jernih", "asli"):
    for f in glob.glob(os.path.join(P, "foto", sub, "*")):
        if f.lower().endswith((".jpg", ".jpeg", ".png")): names.add(os.path.splitext(os.path.basename(f))[0])
for n in sorted(names):
    pick = None
    for sub in ("jernih", "asli"):
        for ext in (".jpg", ".jpeg", ".png"):
            c = os.path.join(P, "foto", sub, n + ext)
            if os.path.exists(c) and not pick: pick = (c, sub)
    im = Image.open(pick[0]).convert("RGB")
    if max(im.size) > 2600: im.thumbnail((2600, 2600), Image.LANCZOS)
    im.save(os.path.join(dst, n + ".jpg"), quality=92)
    res[n] = {"file": n + ".jpg", "w": im.size[0], "h": im.size[1], "sumber": pick[1]}
print(json.dumps(res))
`;
  const fr = run("python", ["-I", "-c", pf, P, fotoDir]);
  if (fr.status !== 0) throw new Error("Pemrosesan foto gagal: " + (fr.stderr || "").slice(0, 300));
  Object.assign(fotoInfo, JSON.parse(fr.stdout));
  const asli = Object.entries(fotoInfo).filter(([, v]) => v.sumber === "asli").map(([k]) => k);
  if (asli.length) console.log("Peringatan: foto belum jernih (pakai asli):", asli.join(", "));
}
if (!files.length && !Object.keys(fotoInfo).length) console.log("Peringatan: belum ada PNG transparan di " + kartunDir + "; adegan bertokoh tampil tanpa tokoh.");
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
// sisipJeda {ms, tambah}: menambah hening pada narasi tanpa mengubah berkas tahap 1; semua waktu sesudah ms digeser
let narasi = final;
if (cfg0.sisipJeda) {
  const { ms: di, tambah } = cfg0.sisipJeda;
  const geser = (t) => (t >= di ? t + tambah : t);
  narasi = path.join(pub, "narasi-jeda.wav");
  const j = run("ffmpeg", ["-v", "error", "-y", "-i", final, "-filter_complex", `[0]atrim=0:${di / 1000},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=mono[a];anullsrc=r=48000:cl=mono:d=${tambah / 1000}[s];[0]atrim=${di / 1000},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=mono[b];[a][s][b]concat=n=3:v=0:a=1`, narasi]);
  if (j.status !== 0) throw new Error("Sisip jeda gagal: " + j.stderr.slice(0, 300));
  duck.durationMs += tambah;
  for (const w of words) (w.startMs = geser(w.startMs)), (w.endMs = geser(w.endMs));
  for (const a of cfg0.adegan) a.startMs = geser(a.startMs);
  for (const x of cfg0.sfxTambah ?? []) x.dariMs = geser(x.dariMs);
  for (const x of cfg0.sfxLatar ?? []) (x.dariMs = geser(x.dariMs)), (x.keMs = geser(x.keMs));
}
// ekorMs: hening tambahan sesudah narasi (adegan terakhir tetap tampil)
if (cfg0.ekorMs) duck.durationMs += cfg0.ekorMs;
// 1a. klip animasi berlatar hijau (#00B140) -> urutan PNG transparan terpotong ke kotak isi gabungan
const klipInfo = {};
for (const nama of [...new Set(cfg0.adegan.flatMap((a) => [a.klip, ...(a.pelaku ?? []).map((p) => p.klip)]).filter(Boolean))]) {
  const sumber = path.join(kartunDir, nama);
  if (!fs.existsSync(sumber)) {
    console.log("Peringatan: klip belum ada, adegan memakai PNG diam:", nama);
    continue;
  }
  const kid = nama.replace(/\.[a-z0-9]+$/i, "");
  const dir = path.join(pub, "klip", kid);
  const meta = path.join(dir, "meta.json");
  if (!fs.existsSync(meta) || fs.statSync(meta).mtimeMs < fs.statSync(sumber).mtimeMs) {
    fs.rmSync(dir, { recursive: true, force: true });
    const raw = path.join(dir, "raw");
    fs.mkdirSync(raw, { recursive: true });
    const k = run("ffmpeg", ["-v", "error", "-y", "-i", sumber, "-vf", "fps=30,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x00B140," + (cfg0.kunciWarna ? "format=rgba" : "chromakey=0x00B140:0.16:0.06,format=rgba,despill=type=green"), path.join(raw, "%03d.png")]);
    if (k.status !== 0) throw new Error("Chroma key klip gagal: " + (k.stderr || "").slice(0, 300));
    const pk = `
import sys, json, glob, os
from PIL import Image
raw, dst = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(os.path.join(raw, "*.png")))
bb = None
if len(sys.argv) > 3:
    # kunciWarna: hanya hijau yang dibuang, biru muda (air mata, wajah pucat) tetap utuh
    from PIL import ImageChops
    for f in fs:
        r, g, b, _ = Image.open(f).convert("RGBA").split()
        mx = ImageChops.lighter(r, b)
        hijau = ImageChops.subtract(g, mx)
        alfa = hijau.point(lambda v: max(0, min(255, (75 - v) * 255 // 45)))
        g = Image.composite(ImageChops.darker(g, mx), g, hijau.point(lambda v: 255 if v > 18 else 0))
        Image.merge("RGBA", (r, g, b, alfa)).save(f)
for f in fs:
    b = Image.open(f).getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    if b: bb = b if not bb else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
m = 8
bb = (max(0, bb[0] - m), max(0, bb[1] - m), bb[2] + m, bb[3] + m)
for f in fs:
    Image.open(f).crop(bb).save(os.path.join(dst, os.path.basename(f)))
print(json.dumps({"n": len(fs), "x": bb[0], "y": bb[1], "w": bb[2] - bb[0], "h": bb[3] - bb[1]}))
`;
    const kp = run("python", ["-I", "-c", pk, raw, dir, ...(cfg0.kunciWarna ? ["warna"] : [])]);
    if (kp.status !== 0) throw new Error("Pemotongan klip gagal: " + (kp.stderr || "").slice(0, 300));
    fs.rmSync(raw, { recursive: true, force: true });
    wr(meta, JSON.parse(kp.stdout));
  }
  klipInfo[nama] = { dir: "klip/" + kid, ...(nama.startsWith("flow/") ? { bolak: true } : {}), ...(nama.startsWith("sekali/") ? { sekali: true } : {}), ...JSON.parse(fs.readFileSync(meta, "utf8")) };
  // klipPas: kaki klip disamakan dengan PNG diam (y=1320) supaya tidak menimpa teks
  if (cfg0.klipPas) {
    const k = klipInfo[nama];
    const f = Math.min(1.15, 1150 / k.h, 1060 / k.w);
    klipInfo[nama] = { ...k, w: Math.round(k.w * f), h: Math.round(k.h * f), x: Math.round(540 - (k.w * f) / 2), y: Math.round(1320 - k.h * f) };
  }
}

// koreksi ejaan khusus episode: [{startMs, t}] mengganti teks kata yang mulai pada startMs persis (tanpa mengubah waktu)
for (const k of cfg0.koreksi ?? []) {
  const w = words.find((x) => x.startMs === k.startMs);
  if (!w) throw new Error("Koreksi: tidak ada kata pada startMs " + k.startMs);
  w.t = k.t;
}
// tanpaKutipSesudahMs: buang tanda kutip transkrip sesudah waktu itu (kalimat kutipan pembuka tetap berkutip)
if (cfg0.tanpaKutipSesudahMs !== undefined) for (const w of words) if (w.startMs > cfg0.tanpaKutipSesudahMs) w.t = w.t.replace(/["“”]/g, "");
// kata yang dikosongkan lewat koreksi (suku kata terpisah di transkrip) tidak ditampilkan
for (let i = words.length - 1; i >= 0; i--) if (!words[i].t) words.splice(i, 1);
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
const kataTerdekat = (ms) => words.reduce((b, w, i) => (Math.abs(w.startMs - ms) < Math.abs(words[b].startMs - ms) ? i : b), 0);
// persis: batas adegan tepat di startMs (boleh di tengah jeda), kata mulai dari yang pertama sesudahnya
const sesudah = (ms) => { const k = words.findIndex((w) => w.startMs >= ms - 50); return k < 0 ? words.length : k; };
const idx = cfg0.adegan.map((a, i) => (i === 0 ? 0 : a.persis ? sesudah(a.startMs) : a.tepat ? kataTerdekat(a.startMs) : snapIdx(a.startMs)));
const batas = idx.map((k, i) => (i === 0 ? 0 : cfg0.adegan[i].persis ? cfg0.adegan[i].startMs : Math.min(words[k].startMs, words[k - 1].endMs)));
const adegan = cfg0.adegan.map((a0, i, all) => {
  const a = { ...a0, startMs: batas[i] };
  const endMs = all[i + 1] ? batas[i + 1] : duck.durationMs;
  const ws = words.slice(idx[i], all[i + 1] ? idx[i + 1] : words.length);
  const i0 = a.file ? info[a.file] : null;
  const fi = a.foto ? fotoInfo[String(a.foto).replace(/\.[a-z]+$/i, "")] : null;
  if (a.foto && !fi) throw new Error("Foto tidak ada di PROJECTS/ID/foto: " + a.foto);
  if (a.file && !i0) console.log("Peringatan: PNG belum ada, adegan " + (i + 1) + " tanpa tokoh:", a.file);
  // pelaku di atas lukisan: ukuran dihitung dari PNG atau klip
  const pelaku = (a.pelaku ?? []).map((p) => {
    const i1 = info[p.img];
    if (!i1) throw new Error("PNG pelaku tidak ada: " + p.img);
    const k = p.klip ? klipInfo[p.klip] : null;
    return { ...p, klip: k ?? undefined, h: Math.round((p.w * (k ? k.h : i1.h)) / (k ? k.w : i1.w)) };
  });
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
    ...(i0 ? { gambar: { file: a.file, w: i0.w, h: i0.h, jenis: a.jenis, ...(a.klip && klipInfo[a.klip] ? { klip: klipInfo[a.klip] } : {}) } } : {}),
    ...(fi ? { foto: { file: fi.file, w: fi.w, h: fi.h, mode: a.mode, sorot: a.sorot, rasio: a.rasio, fokus: a.fokus, zoom: a.zoom, geser: a.geser, miring: a.miring } } : {}),
    balik: !!a.balik,
    ...(a.palet !== undefined ? { palet: a.palet } : {}),
    ...(a.tepat ? { tepat: true } : {}),
    ...Object.fromEntries(["warnaTeks", "berita", "hujan", "gelap", "skala", "dy"].filter((x) => a[x] !== undefined).map((x) => [x, a[x]])),
    ...(a.transisi ? { transisi: a.transisi } : {}),
    ...(a.koran ? { koran: a.koran } : {}),
    ...(a.titik ? { titik: a.titik } : {}),
    ...(benda.length ? { benda } : {}),
    ...(pelaku.length ? { pelaku } : {}),
    ...Object.fromEntries(["latar", "tint", "kam", "hiasan", "tanpaTeks", "guncang"].filter((x) => a[x] !== undefined).map((x) => [x, a[x]])),
    ...(a.efek ? { efek: a.efek } : {}),
    // tahanTeks: kalimat terakhir tetap di layar sampai adegan habis
    potong: a.tahanTeks ? [{ ...chunk(ws)[0], endMs: endMs + 400, kata: chunk(ws).flatMap((p) => p.kata) }] : chunk(ws),
  };
});

// latar lukisan penuh: PROJECTS/ID/latar -> public/produksi/ID/latar
for (const f of new Set(cfg0.adegan.map((a) => a.latar).filter(Boolean))) {
  fs.mkdirSync(path.join(pub, "latar"), { recursive: true });
  fs.copyFileSync(must(path.join(P, "latar", f)), path.join(pub, "latar", f));
}

// 3. data.json, entry.tsx, aset
const data = { id, rev, ...(cfg0.teksBawah ? { teksBawah: cfg0.teksBawah } : {}), kertas: !!cfg0.kertas, durationMs: duck.durationMs, closingFrames: cfg0.penutup ? 165 : 45, ...(cfg0.penutup ? { penutup: cfg0.penutup } : {}), teks: cfg0.teks ?? "caption", ...(cfg0.efekKata ? { efekKata: cfg0.efekKata } : {}), ...(cfg0.kotakMs ? { kotakMs: cfg0.kotakMs } : {}), ...(cfg0.paralaks ? { paralaks: true } : {}), warna: cfg0.warna, adegan };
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
fs.copyFileSync(narasi, path.join(pub, "narasi.wav"));
fs.mkdirSync(path.join(pub, rev), { recursive: true });
fs.copyFileSync(path.join(T, "Lora.woff2"), path.join(pub, rev, "Lora.woff2"));
fs.copyFileSync(path.join(T, "lora-OFL.txt"), path.join(pub, rev, "lora-OFL.txt"));
console.log("Siap:", path.relative(root, src), "| adegan", adegan.length);

// 4. SFX lembut tiap ganti adegan
const cfg = json(path.join(T, "aturan-sfx.json"));
// adegan.bunyi: id SFX untuk peralihan adegan itu, atau false untuk hening
const sfx = adegan.slice(1).flatMap((a, i) => {
  const b = cfg0.adegan[i + 1].bunyi;
  return b === false ? [] : [{ id: b ?? cfg.gantiPer?.[a.transisi] ?? cfg.ganti.id, at: Math.max(0, a.startMs + cfg.ganti.offset), dur: cfg.ganti.dur }];
});
// berkas: bunyi milik episode (PROJECTS/ID/assets); asal = LUFS berkas, lufs = sasaran (tidak di atas level SFX baku)
for (const x of cfg0.sfxTambah ?? []) sfx.push({ id: x.id, at: x.dariMs, dur: x.dur, ...(x.berkas ? { berkas: must(path.join(P, "assets", x.berkas)), asal: x.asal, bebas: !!x.bebas, lufs: x.bebas ? x.lufs : Math.min(x.lufs ?? cfg.targetLufs, cfg.targetLufs), mulai: x.mulai ?? 0 } : {}) });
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
const latarSfx = (cfg0.sfxLatar ?? []).map((l) => ({ id: l.id, at: l.dariMs, dur: l.keMs - l.dariMs, musik: !!l.musik, lufs: l.sesuaiBrief ? l.lufs : Math.min(l.lufs ?? -40, cfg.targetLufs) }));

if (flag("--render")) {
  const cup = opt("--cuplikan", null);
  const out = path.join(here, "out", id);
  fs.mkdirSync(out, { recursive: true });
  const nama = "tokoh-hidup-" + rev + (cup ? "-cuplikan" + cup : "");
  const bisu = path.join(out, nama + "-tanpa-sfx.mp4");
  const hasil = path.join(out, nama + ".mp4");
  // public ramping: hanya folder episode ini (persimpangan, tanpa salinan) agar Remotion tidak menyalin ratusan MB episode lain tiap render
  const slim = path.join(here, "out", ".public-" + id);
  fs.rmSync(slim, { recursive: true, force: true });
  fs.mkdirSync(path.join(slim, "produksi"), { recursive: true });
  fs.symlinkSync(pub, path.join(slim, "produksi", id), "junction");
  const ra = ["remotion", "render", path.join("src/produksi", id, rev, "entry.tsx"), "Episode", bisu, "--concurrency=6", "--gl=angle", "--public-dir=" + slim];
  if (cup) ra.push("--frames=0-" + Math.round(+cup * 30));
  console.log("Render video…");
  let r = run("npx", ra, { cwd: here, stdio: "inherit" });
  if (r.status !== 0) {
    // cadangan: tanpa GPU (angle) dan konkurensi lama bila mode cepat gagal di mesin ini
    console.log("Render cepat gagal, mengulang dengan pengaturan lama…");
    r = run("npx", ra.filter((x) => x !== "--gl=angle").map((x) => (x === "--concurrency=6" ? "--concurrency=4" : x)), { cwd: here, stdio: "inherit" });
  }
  if (r.status !== 0) throw new Error("Render gagal");
  // instrumen milik Romo dicatat terpisah: registry.json ikut dikunci oleh pipeline
  const reg = { ...json(path.join(here, "src/audio/registry.json")), ...json(path.join(here, "public/audio-v1/instrumen-romo.json")) };
  const total = (duck.durationMs / 1000 + (cfg0.penutup ? 5.5 : 1.5)).toFixed(2);
  const a = ["-v", "error", "-y", "-i", narasi];
  sfx.forEach((x) => a.push("-i", x.berkas ?? path.join(here, "public/audio-v1/sfx", x.id + ".wav")));
  latarSfx.forEach((x) => a.push("-stream_loop", "-1", "-i", path.join(here, "public/audio-v1", x.musik ? "musik" : "sfx", x.id + (x.musik ? ".mp3" : ".wav"))));
  const f = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${total}[n]`];
  latarSfx.forEach((x, i) => {
    const d = x.dur / 1000;
    const vol = Math.pow(10, (x.lufs - reg[x.id].lufs) / 20);
    f.push(`[${sfx.length + 1 + i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=1.5,afade=t=out:st=${Math.max(0.1, d - 2)}:d=1.9,volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[l${i}]`);
  });
  sfx.forEach((x, i) => {
    const d = x.dur / 1000;
    const vol = Math.pow(10, ((x.lufs ?? cfg.targetLufs) - (x.asal ?? reg[x.id].lufs)) / 20);
    f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=${x.mulai ?? 0}:${(x.mulai ?? 0) + d},asetpts=PTS-STARTPTS,asetpts=PTS-STARTPTS,${x.bebas ? "" : `lowpass=f=${cfg.lowpassHz},afade=t=in:d=${cfg.fadeMasukDetik},`}afade=t=out:st=${Math.max(0.02, d - cfg.fadeKeluarDetik)}:d=${Math.min(cfg.fadeKeluarDetik, d - 0.02)},volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[s${i}]`);
  });
  const semua = [...sfx.map((_, i) => `[s${i}]`), ...latarSfx.map((_, i) => `[l${i}]`)];
  f.push(semua.length ? `[n]${semua.join("")}amix=inputs=${semua.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]` : `[n]anull[a]`);
  a.push("-i", bisu, "-filter_complex", f.join(";"), "-map", `${semua.length + 1}:v`, "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", hasil);
  const m = run("ffmpeg", a);
  if (m.status !== 0) throw new Error("Campur SFX gagal: " + m.stderr.slice(0, 400));
  console.log("Hasil:", path.relative(root, hasil), "| efek suara", sfx.length, "| latar", latarSfx.length);
}

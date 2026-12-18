// Templat baku "Coret Lincah" (stickman Ceko + teks kinetik). Pakai:
//   node REMOTION/renungan/coret-lincah.mjs ID [--rev cl-r01] [--render] [--cuplikan DETIK] [--atur-ulang]
// Hanya butuh keluaran tahap 1 (transcript/kata.json, audio/final.wav, audio/duck.json). Storyboard tidak wajib.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const T = path.join(here, "src/templat/coret-lincah");
const args = process.argv.slice(2);
const id = args.find((a, i) => !a.startsWith("--") && !(i && ["--rev", "--cuplikan"].includes(args[i - 1])));
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const flag = (n) => args.includes(n);
if (!id) {
  console.error("Pakai: node REMOTION/renungan/coret-lincah.mjs ID [--rev cl-r01] [--render] [--cuplikan DETIK] [--atur-ulang]");
  process.exit(1);
}
const rev = opt("--rev", "cl-r01");
const P = path.join(root, "PROJECTS", id);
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
const ar = json(path.join(T, "aturan-adegan.json"));
const ab = json(path.join(T, "aturan-benda.json"));
const koreksi = { ...json(path.join(here, "src/templat/lukisan-hidup/koreksi-kata.json")), ...(fs.existsSync(path.join(P, "coret-lincah/koreksi.json")) ? json(path.join(P, "coret-lincah/koreksi.json")) : {}) };
const stop = new RegExp("^(" + ar.kataTakTekan + ")$", "i");

// kata + koreksi
const words = kata.map((w) => {
  let t = w.text.trim();
  const m = t.match(/^([A-Za-z]+)(.*)$/);
  if (m && koreksi[m[1].toLowerCase()]) t = koreksi[m[1].toLowerCase()] + m[2];
  return { t, startMs: w.startMs, endMs: w.endMs };
});

// adegan otomatis dari kalimat (disimpan sekali di adegan.json, boleh disetel tangan)
const ap = path.join(P, "coret-lincah/adegan.json");
if (!fs.existsSync(ap) || flag("--atur-ulang")) {
  const sentences = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (/[.?!]$/.test(w.t)) (sentences.push(cur), (cur = []));
  }
  if (cur.length) sentences.push(cur);
  // pecah kalimat > 6,5 detik di koma; gabung kalimat < 2,4 detik
  const blocks = [];
  for (const s of sentences) {
    const dur = s[s.length - 1].endMs - s[0].startMs;
    if (dur > 6500) {
      let part = [];
      for (const w of s) {
        part.push(w);
        if (/,$/.test(w.t) && part[part.length - 1].endMs - part[0].startMs > 2400) (blocks.push(part), (part = []));
      }
      if (part.length) blocks.push(part);
    } else blocks.push(s);
  }
  const grup = [];
  for (const b of blocks) {
    const p = grup[grup.length - 1];
    if (p && p[p.length - 1].endMs - p[0].startMs < 2400 && !/\?$/.test(p[p.length - 1].t)) p.push(...b);
    else grup.push(b);
  }
  const chunk = (ws) => {
    const out = [];
    let c = [];
    for (const w of ws) {
      c.push(w);
      if (c.length >= 4 || /[,.?!]$/.test(w.t)) (out.push(c), (c = []));
    }
    if (c.length) out.push(c);
    const merged = [];
    for (const x of out) {
      const q = merged[merged.length - 1];
      if (q && x.length === 1 && q.length < 4) q.push(...x);
      else merged.push(x);
    }
    return merged.map((c2, i, all) => {
      const best = c2.length >= 2 ? [...c2].filter((w) => w.t.replace(/\W/g, "").length >= 6 && !stop.test(w.t.replace(/\W/g, ""))).sort((x, y) => y.t.length - x.t.length)[0] : null;
      return {
        startMs: c2[0].startMs,
        endMs: all[i + 1] ? all[i + 1][0].startMs : c2[c2.length - 1].endMs + 200,
        kata: c2.map((w) => ({ t: w.t.replace(/[,.]$/, ""), startMs: w.startMs, endMs: w.endMs, ...(w === best ? { tekan: true } : {}) })),
      };
    });
  };
  let siklus = 0;
  let mekarSudah = false;
  let prevEmosi = "";
  let varSedih = 0;
  const adegan = grup.map((g, i) => {
    const teks = g.map((w) => w.t).join(" ").toLowerCase();
    const hit = ar.pose.find((r) => new RegExp(r.cocok, "i").test(teks));
    let pick = hit ?? ar.siklus[siklus++ % ar.siklus.length];
    if (pick.emosi === "sedih" && prevEmosi === "sedih") pick = [{ pose: "pikir", emosi: "bingung" }, { pose: "idle", emosi: "netral" }, { pose: "tunjuk", emosi: "netral" }][varSedih++ % 3];
    prevEmosi = pick.emosi;
    const pal = ar.palet[pick.emosi] ?? ar.palet.netral;
    const startMs = i === 0 ? 0 : g[0].startMs;
    const endMs = grup[i + 1] ? grup[i + 1][0].startMs : duck.durationMs;
    const jalan = pick.pose === "jalan" || pick.pose === "lari";
    const kiri = i % 2 === 0;
    const sk = ar.skala;
    const yy = ar.lantaiY - 150 * sk - 8;
    // benda cerita dari isi narasi
    const sisiProp = kiri ? 760 : 320;
    const benda = [];
    let lantaiJenis;
    const hitAll = ab.aturan.filter((r) => new RegExp(r.cocok, "i").test(teks));
    for (const r of hitAll) {
      if (r.lantai) lantaiJenis = lantaiJenis ?? r.lantai;
      for (const nm of [].concat(r.benda ?? [])) if (!benda.some((q) => q.t === nm)) benda.push({ t: nm });
    }
    if (/berbunga|mekar|indah|bunga kecil/i.test(teks)) mekarSudah = true;
    for (const q of benda) {
      if (q.t === "bunga") (q.x = sisiProp, q.mekar = mekarSudah);
      if (["tanah", "penyiram", "sinar"].includes(q.t)) q.x = sisiProp;
      if (q.t === "sempit") q.x = kiri ? 340 : 740;
      if (q.t === "penyiram" && new RegExp(ab.kosongKata, "i").test(teks)) q.kosong = true;
      if (q.t === "matahari") q.x = kiri ? 880 : 200;
      if (q.t === "tanya" || q.t === "hati" || q.t === "lampu") q.x = sisiProp;
    }
    if (benda.some((q) => q.t === "sempit")) for (let k = benda.length - 1; k >= 0; k--) if (benda[k].t === "kota") benda.splice(k, 1);
    if (!benda.length && !lantaiJenis) benda.push({ t: ab.bawaan });
    // karusel untuk kalimat daftar (>= 3 klausa bergambar)
    const klausa = [];
    let kc = [];
    for (const w of g) (kc.push(w), /[,.]$/.test(w.t) && (klausa.push(kc), (kc = [])));
    if (kc.length) klausa.push(kc);
    const kartu = klausa
      .map((k) => {
        const tk = k.map((w) => w.t).join(" ").toLowerCase();
        const r = ab.aturan.find((q) => q.benda && ab.karusel.includes([].concat(q.benda)[0]) && new RegExp(q.cocok, "i").test(tk));
        if (!r) return null;
        const nm = [].concat(r.benda)[0];
        return { benda: { t: nm, ...(nm === "penyiram" && new RegExp(ab.kosongKata, "i").test(tk) ? { kosong: true } : {}), ...(nm === "bunga" ? { mekar: mekarSudah } : {}) }, startMs: k[0].startMs };
      })
      .filter(Boolean);
    const pakaiKarusel = kartu.length >= 3;
    return {
      id: "a" + String(i + 1).padStart(2, "0"),
      startMs,
      endMs,
      bg: { a: pal.a, b: pal.b, pola: ["titik", "garis", "polos"][i % 3], gambar: ({ senang: "latar-senang", sedih: "latar-sedih", bingung: "latar-tanya", kaget: "latar-kaget", netral: "latar-netral", lega: "latar-lega", marah: "latar-kaget" })[pick.emosi] + ".svg" },
      lantai: ar.lantaiY,
      warnaTeks: pal.teks,
      aksen: pal.aksen,
      syal: pal.syal,
      sapuan: pal.sapuan,
      lantaiJenis,
      benda: pakaiKarusel ? [] : benda,
      ...(pakaiKarusel ? { karusel: kartu } : {}),
      aktor: [{ pose: pick.pose, emosi: pick.emosi, x0: jalan ? (kiri ? 260 : 820) : kiri ? 340 : 740, x1: jalan ? (kiri ? 820 : 260) : kiri ? 340 : 740, y: pakaiKarusel ? ar.lantaiY - 150 * 1.1 - 8 : yy, skala: pakaiKarusel ? 1.1 : sk, balik: !kiri }],
      potong: chunk(g),
    };
  });
  wr(ap, { catatan: ["Dibuat otomatis dari kalimat. Boleh disetel tangan: pose, emosi, bg.gambar (dari public/coret-lincah), props, overlay.", "--atur-ulang menimpa berkas ini."], adegan });
  console.log("adegan.json dibuat otomatis:", path.relative(root, ap), "|", adegan.length, "adegan");
}
const adegan = json(ap).adegan;

// data.json + entry.tsx + aset
const data = { id, rev, durationMs: duck.durationMs, closingFrames: 45, adegan };
const src = path.join(here, "src/produksi", id, rev);
wr(path.join(src, "data.json"), data);
wr(
  path.join(src, "entry.tsx"),
  `import { Composition, registerRoot } from "remotion";
import { CoretLincah, FPS, durasi, type Data } from "../../../templat/coret-lincah/Episode";
import raw from "./data.json";

const data = raw as unknown as Data;

registerRoot(() => (
  <Composition
    id="Episode"
    component={CoretLincah}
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
fs.mkdirSync(pub, { recursive: true });
fs.copyFileSync(final, path.join(pub, "narasi.wav"));
console.log("Siap:", path.relative(root, src), "| adegan", adegan.length);

// sfx otomatis dari data
const cfg = json(path.join(T, "aturan-sfx.json"));
const sfx = [];
adegan.forEach((a, i) => {
  if (i) sfx.push({ id: cfg.sapuan.id, at: Math.max(0, a.startMs + cfg.sapuan.offset), dur: cfg.sapuan.dur });
  if (a.aktor.some((c) => c.pose === "jalan" || c.pose === "lari")) sfx.push({ id: cfg.jalan.id, at: a.startMs + cfg.jalan.offset, dur: Math.min(cfg.jalan.dur, a.endMs - a.startMs + 800) });
  for (const p of a.potong) for (const k of p.kata) if (k.tekan) sfx.push({ id: cfg.tekan.id, at: k.startMs + cfg.tekan.offset, dur: cfg.tekan.dur });
});
sfx.sort((x, y) => x.at - y.at);

if (flag("--render")) {
  const cup = opt("--cuplikan", null);
  const out = path.join(here, "out", id);
  fs.mkdirSync(out, { recursive: true });
  const nama = "coret-lincah-" + rev + (cup ? "-cuplikan" + cup : "");
  const bisu = path.join(out, nama + "-tanpa-sfx.mp4");
  const hasil = path.join(out, nama + ".mp4");
  const ra = ["remotion", "render", path.join("src/produksi", id, rev, "entry.tsx"), "Episode", bisu, "--concurrency=4"];
  if (cup) ra.push("--frames=0-" + Math.round(+cup * 30));
  console.log("Render video…");
  const r = run("npx", ra, { cwd: here, stdio: "inherit" });
  if (r.status !== 0) throw new Error("Render gagal");
  const reg = json(path.join(here, "src/audio/registry.json"));
  const total = (duck.durationMs / 1000 + 1.5).toFixed(2);
  const mix = (only, o) => {
    const a = ["-v", "error", "-y"];
    if (only) a.push("-f", "lavfi", "-t", total, "-i", "anullsrc=r=48000:cl=stereo");
    else a.push("-i", final);
    sfx.forEach((x) => a.push("-i", path.join(here, "public/audio-v1/sfx", x.id + ".wav")));
    const f = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${total}[n]`];
    sfx.forEach((x, i) => {
      const d = x.dur / 1000;
      const vol = Math.pow(10, (cfg.targetLufs - reg[x.id].lufs) / 20);
      f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${d},asetpts=PTS-STARTPTS,lowpass=f=${cfg.lowpassHz},afade=t=in:d=${cfg.fadeMasukDetik},afade=t=out:st=${Math.max(0.02, d - cfg.fadeKeluarDetik)}:d=${Math.min(cfg.fadeKeluarDetik, d - 0.02)},volume=${vol.toFixed(4)},adelay=${x.at}|${x.at}[s${i}]`);
    });
    f.push(`[n]${sfx.map((_, i) => `[s${i}]`).join("")}amix=inputs=${sfx.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]`);
    if (only) a.push("-filter_complex", f.join(";"), "-map", "[a]", o);
    else a.push("-i", bisu, "-filter_complex", f.join(";"), "-map", `${sfx.length + 1}:v`, "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", o);
    return run("ffmpeg", a);
  };
  const m = mix(false, hasil);
  if (m.status !== 0) throw new Error("Campur SFX gagal: " + m.stderr.slice(0, 400));
  console.log("Hasil:", path.relative(root, hasil), "| efek suara", sfx.length);
}

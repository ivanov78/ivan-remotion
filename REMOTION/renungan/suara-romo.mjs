import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const [input, ...args] = process.argv.slice(2);
const sync = args.includes("--sinkron");
const plan = args.find((a) => a.endsWith(".json"));
if (!input || args.some((x) => x !== plan && x !== "--sinkron"))
  throw Error("node suara-romo.mjs public/narasi.mp4 [edit.json] [--sinkron]");
const config = plan ? JSON.parse(fs.readFileSync(plan, "utf8")) : {};
const rate = 48000,
  fade = 480;
const preset = {
  ambangDb: -42,
  jedaMinMs: 1250,
  sisaMs: 900,
  awalMs: 300,
  akhirMs: 500,
  efek: "highpass=f=65,afftdn=nr=6:nf=-48:tn=0,equalizer=f=125:t=q:w=1:g=2,equalizer=f=290:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=1.3,acompressor=threshold=0.16:ratio=2:attack=18:release=130",
  target: "loudnorm=I=-17:TP=-2:LRA=9",
};
function run(...args) {
  const r = spawnSync(
    "ffmpeg",
    ["-nostdin", "-hide_banner", "-nostats", "-n", ...args],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (r.error || r.status !== 0) throw r.error ?? Error(r.stderr.slice(-2000));
  return r.stderr;
}
const folder = path.join("out", "suara-romo");
fs.mkdirSync(folder, { recursive: true });
const base = path.join(
  folder,
  path.parse(input).name + (sync ? "-sinkron" : "-rapi"),
);
let dest = base;
for (let n = 2; [".wav", ".json"].some((e) => fs.existsSync(dest + e)); n++)
  dest = base + "-" + n;
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "romo-"));
try {
  const raw = path.join(temp, "asal.f32"),
    edit = path.join(temp, "edit.f32");
  const fmt = ["-f", "f32le", "-ar", String(rate), "-ac", "1"];
  run("-i", input, "-map", "0:a:0", "-vn", ...fmt, raw);
  const total = fs.statSync(raw).size / 4;
  const ms = (s) => Math.round(s / 48);
  if (!total) throw Error("Audio kosong");
  function ranges(key) {
    return (config[key] ?? []).map(([a, b]) => {
      if (
        !Number.isInteger(a) ||
        !Number.isInteger(b) ||
        a < 0 ||
        a >= b ||
        b * 48 > total
      )
        throw Error("Rentang tidak valid " + key);
      return [a * 48, b * 48];
    });
  }
  const protect = ranges("jaga");
  const cuts = ranges("buang").map(([a, b]) => ({ a, b, why: "manual" }));
  const overlap = ({ a, b }, [x, y]) => a < y && b > x;
  if (!sync) {
    const log = run(
      ...fmt,
      "-i",
      raw,
      "-af",
      "silencedetect=n=" + preset.ambangDb + "dB:d=0.55",
      "-f",
      "null",
      "-",
    );
    for (const match of log.matchAll(
      /silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g,
    )) {
      const end = Math.min(total, Math.round(+match[1] * rate)),
        len = Math.round(+match[2] * rate);
      const start = Math.max(0, end - len);
      let a, b;
      if (start < 48) {
        a = 0;
        b = end - preset.awalMs * 48;
      } else if (total - end < 48) {
        a = start + preset.akhirMs * 48;
        b = total;
      } else if (len >= preset.jedaMinMs * 48) {
        a = start + preset.sisaMs * 24;
        b = end - preset.sisaMs * 24;
      } else continue;
      if (
        b - a >= 4800 &&
        !protect.some((p) => overlap({ a: start, b: end }, p)) &&
        !cuts.some((c) => overlap(c, [start, end]))
      )
        cuts.push({ a, b, why: "hening" });
    }
  }
  cuts.sort((x, y) => x.a - y.a);
  for (const [i, c] of cuts.entries())
    if ((i && cuts[i - 1].b > c.a) || protect.some((p) => overlap(c, p)))
      throw Error("Rentang edit tumpang tindih");
  const src = fs.openSync(raw, "r"),
    out = fs.openSync(edit, "wx");
  let pos = 0,
    removed = 0;
  const timeline = [];
  try {
    for (const { a, b, why } of [...cuts, { a: total, b: total }]) {
      const buf = Buffer.alloc(rate * 4);
      for (let i = pos; i < a; ) {
        const count = Math.min(rate, a - i);
        if (fs.readSync(src, buf, 0, count * 4, i * 4) !== count * 4)
          throw Error("Gagal membaca audio");
        for (let j = 0; j < count; j++) {
          const gain = Math.min(
            1,
            pos ? (i + j - pos) / fade : 1,
            a < total ? (a - i - j - 1) / fade : 1,
          );
          if (gain < 1) buf.writeFloatLE(buf.readFloatLE(j * 4) * gain, j * 4);
        }
        fs.writeFileSync(out, buf.subarray(0, count * 4));
        i += count;
      }
      if (why) {
        timeline.push({
          dariMs: ms(a),
          sampaiMs: ms(b),
          posisiHasilMs: ms(a - removed),
          alasan: why,
          aksi: sync ? "senyap" : "potong",
        });
        if (sync) {
          for (let i = a; i < b; i += rate)
            fs.writeFileSync(out, Buffer.alloc(Math.min(rate, b - i) * 4));
        } else removed += b - a;
      }
      pos = b;
    }
  } finally {
    fs.closeSync(src);
    fs.closeSync(out);
  }
  function measure(file, filters, format = []) {
    const log = run(
      ...format,
      "-i",
      file,
      "-af",
      filters + ":print_format=json",
      "-f",
      "null",
      "-",
    );
    const m = JSON.parse(
      log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1),
    );
    if (!Number.isFinite(+m.input_i)) throw Error("Suara tidak terukur");
    return m;
  }
  const fx = preset.efek + "," + preset.target;
  const m = measure(edit, fx, fmt);
  const second =
    fx +
    ":measured_I=" +
    m.input_i +
    ":measured_TP=" +
    m.input_tp +
    ":measured_LRA=" +
    m.input_lra +
    ":measured_thresh=" +
    m.input_thresh +
    ":offset=" +
    m.target_offset +
    ":linear=true,aresample=48000,apad=whole_len=" +
    (total - removed) +
    ",atrim=end_sample=" +
    (total - removed);
  const file = dest + ".wav";
  run(...fmt, "-i", edit, "-af", second, "-c:a", "pcm_s24le", file);
  const result = measure(file, preset.target);
  const report = {
    input,
    file,
    preset,
    asalMs: ms(total),
    hasilMs: ms(total - removed),
    LUFS: +result.input_i,
    dBTP: +result.input_tp,
    timeline,
  };
  fs.writeFileSync(dest + ".json", JSON.stringify(report, null, 2), {
    flag: "wx",
  });
  console.log(file, report.hasilMs, report.LUFS, report.dBTP, timeline);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { transcribe, toCaptions } from "@remotion/install-whisper-cpp";
export const app = fileURLToPath(new URL("../", import.meta.url));
export const read = (f) =>
  JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
export const write = (f, v) =>
  fs.writeFileSync(
    f,
    typeof v === "string" ? v : JSON.stringify(v, null, 2) + "\n",
    { flag: "wx" },
  );
export function probe(f) {
  return JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration:stream=codec_type,width,height,avg_frame_rate,duration",
        "-of",
        "json",
        f,
      ],
      { encoding: "utf8" },
    ),
  );
}
export function remap(json, report) {
  const rows = Array.isArray(json) ? json : (json?.scenes ?? json?.adegan);
  const cuts = report.timeline.filter((c) => c.aksi === "potong");
  const adjust = (t) =>
    Math.max(
      0,
      Math.min(
        report.hasilMs,
        t -
          cuts.reduce(
            (sum, c) => sum + Math.max(0, Math.min(t, c.sampaiMs) - c.dariMs),
            0,
          ),
      ),
    );
  if (!Array.isArray(rows))
    return {
      warning:
        "Struktur bebas. Baca input/motion.json dan cocokkan dengan audio.",
      scenes: [],
    };
  return {
    basis:
      "Asumsi waktu relatif ke awal rekaman asli. Bandingkan dengan transkrip.",
    scenes: rows.map((r, i) => {
      const a = r?.startMs ?? r?.start_ms ?? r?.dariMs,
        b = r?.endMs ?? r?.end_ms ?? r?.sampaiMs;
      const ok =
        Number.isFinite(a) &&
        Number.isFinite(b) &&
        a >= 0 &&
        b > a &&
        b <= report.asalMs + 1;
      const valid = ok && adjust(b) > adjust(a);
      return {
        index: i,
        id: r?.id ?? i + 1,
        text: r?.text ?? r?.teks ?? "",
        anchor: r?.motion?.anchor_word_id ?? null,
        startMs: valid ? adjust(a) : null,
        endMs: valid ? adjust(b) : null,
        check: !valid
          ? "Cocokkan secara manual dengan ucapan"
          : cuts.some((c) => a < c.sampaiMs && b > c.dariMs)
            ? "Melintasi potongan"
            : "Verifikasi terhadap audio",
      };
    }),
  };
}
export async function prepare(p, meta) {
  const at = (f) => path.join(p, f);
  const node = (script, args, cwd) =>
    execFileSync(process.execPath, [path.join(app, script), ...args], {
      cwd,
      stdio: "inherit",
    });
  const plan = at("input/edit.json"),
    source = at(meta.audio);
  const work = at("audio"),
    base = path.join(
      work,
      "out/suara-romo/narasi-" + (meta.sync ? "sinkron" : "rapi"),
    );
  if (!fs.existsSync(base + ".json")) {
    if (fs.existsSync(base + ".wav"))
      throw Error(
        "Audio parsial. Mulai revisi baru agar berkas lama tetap utuh.",
      );
    node(
      "suara-romo.mjs",
      [
        source,
        ...(fs.existsSync(plan) ? [plan] : []),
        ...(meta.sync ? ["--sinkron"] : []),
      ],
      work,
    );
  }
  const report = read(base + ".json");
  for (const [src, dst] of [
    [base + ".wav", at("audio/final.wav")],
    [base + ".json", at("audio/edit.json")],
  ]) {
    if (!fs.existsSync(dst))
      fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL);
  }
  if (!fs.existsSync(at("storyboard/motion-aligned.json")))
    write(
      at("storyboard/motion-aligned.json"),
      meta.motion
        ? remap(read(at("input/motion.json")), report)
        : { scenes: [], note: "Bangun storyboard dari transkrip." },
    );
  const publicFile = path.join(
    app,
    meta.creative &&
      meta.id.startsWith("uji-") &&
      path.dirname(p) === path.join(app, "out", "uji-produksi")
      ? "public/uji-produksi"
      : "public/produksi",
    meta.id,
    "narasi.wav",
  );
  fs.mkdirSync(path.dirname(publicFile), { recursive: true });
  if (!fs.existsSync(publicFile))
    fs.copyFileSync(
      at("audio/final.wav"),
      publicFile,
      fs.constants.COPYFILE_EXCL,
    );
  if (
    !fs.readFileSync(at("audio/final.wav")).equals(fs.readFileSync(publicFile))
  )
    throw Error("Salinan audio berbeda. Gunakan revisi baru.");
  if (!fs.existsSync(at("audio/duck.json")))
    node("audio-v1/analisis.mjs", [publicFile, at("audio/duck.json")], app);
  if (!fs.existsSync(at("transcript/kata.json"))) {
    const wav = at("transcript/whisper.wav");
    if (!fs.existsSync(wav))
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-n",
        "-i",
        publicFile,
        "-ar",
        "16000",
        "-ac",
        "1",
        wav,
      ]);
    const prev = process.cwd();
    let output;
    try {
      process.chdir(fs.mkdtempSync(at("transcript/run-")));
      output = await transcribe({
        model: "medium",
        whisperPath: path.join(app, "whisper.cpp"),
        whisperCppVersion: "1.5.5",
        inputPath: wav,
        language: "id",
        tokenLevelTimestamps: true,
        printOutput: false,
      });
    } finally {
      process.chdir(prev);
    }
    const { captions } = toCaptions({ whisperCppOutput: output });
    if (!captions.length)
      throw Error("Tidak ada kata yang dikenali. Periksa rekaman.");
    const words = [];
    for (const c of captions) {
      const last = words.at(-1);
      if (last && !/^\s/.test(c.text)) {
        last.text += c.text;
        last.endMs = c.endMs;
        last.confidence = Math.min(last.confidence ?? 1, c.confidence ?? 1);
      } else words.push({ ...c });
    }
    if (!fs.existsSync(at("transcript/token.json")))
      write(at("transcript/token.json"), captions);
    write(at("transcript/kata.json"), words);
  }
  if (!fs.existsSync(at("transcript/narasi.txt")))
    write(
      at("transcript/narasi.txt"),
      read(at("transcript/kata.json"))
        .map((c) => c.text)
        .join("")
        .trim() + "\n",
    );
  console.log(
    "Audio siap",
    report.hasilMs,
    "ms. Periksa sambungan, ejaan, dan waktu sebelum serah tahap 1.",
  );
}
